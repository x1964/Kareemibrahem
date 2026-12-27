import {
  buildSystemPrompt,
  localAnswer,
  type AssistantLocale,
  type AssistantMessage,
  type AssistantPageContext,
} from "@/lib/ai-knowledge";

// Route runs on the Node.js runtime and only handles POST — never prerendered.
const MAX_MESSAGES = 12;
const MAX_CONTEXT_CHARS = 12_000;
const MAX_CONTENT_CHARS = 1_500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;

type Provider = {
  apiKey: string;
  baseUrl: string;
  model: string;
  label: string;
};

function trimSlash(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

/**
 * Resolves an OpenAI-compatible chat provider from environment variables.
 * Priority: AI_API_KEY (+ optional AI_BASE_URL / AI_MODEL), then common provider keys.
 */
function resolveProvider(): Provider | null {
  const baseOverride = process.env.AI_BASE_URL ? trimSlash(process.env.AI_BASE_URL) : undefined;
  const modelOverride = process.env.AI_MODEL?.trim() || undefined;

  const aiKey = process.env.AI_API_KEY?.trim();
  if (aiKey) {
    return {
      apiKey: aiKey,
      baseUrl: baseOverride ?? "https://api.openai.com/v1",
      model: modelOverride ?? "gpt-4o-mini",
      label: "AI_API_KEY",
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      apiKey: openaiKey,
      baseUrl: baseOverride ?? "https://api.openai.com/v1",
      model: modelOverride ?? "gpt-4o-mini",
      label: "OPENAI_API_KEY",
    };
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openrouterKey) {
    return {
      apiKey: openrouterKey,
      baseUrl: baseOverride ?? "https://openrouter.ai/api/v1",
      model: modelOverride ?? "openai/gpt-4o-mini",
      label: "OPENROUTER_API_KEY",
    };
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return {
      apiKey: groqKey,
      baseUrl: baseOverride ?? "https://api.groq.com/openai/v1",
      model: modelOverride ?? "llama-3.3-70b-versatile",
      label: "GROQ_API_KEY",
    };
  }

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY)?.trim();
  if (geminiKey) {
    const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
    return {
      apiKey: geminiKey,
      baseUrl: baseOverride ?? "https://generativelanguage.googleapis.com/v1beta/openai",
      model: modelOverride ?? geminiModel,
      label: process.env.GEMINI_API_KEY?.trim() ? "GEMINI_API_KEY" : "GOOGLE_GENERATIVE_AI_API_KEY",
    };
  }

  const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseekKey) {
    return {
      apiKey: deepseekKey,
      baseUrl: baseOverride ?? "https://api.deepseek.com/v1",
      model: modelOverride ?? "deepseek-chat",
      label: "DEEPSEEK_API_KEY",
    };
  }

  return null;
}

// Lightweight in-memory rate limit (best effort per server instance).
const rateHits = new Map<string, { count: number; start: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (rateHits.size > 5_000) {
    for (const [k, v] of rateHits) {
      if (now - v.start > RATE_LIMIT_WINDOW_MS) rateHits.delete(k);
    }
  }
  const entry = rateHits.get(key);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateHits.set(key, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function textHeaders(mode: string): HeadersInit {
  return {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store, no-transform",
    "X-Assistant-Mode": mode,
    "X-Content-Type-Options": "nosniff",
  };
}

function extractDelta(payload: string): string {
  try {
    const json = JSON.parse(payload) as {
      choices?: Array<{
        delta?: { content?: unknown };
        message?: { content?: unknown };
      }>;
    };
    const choice = json.choices?.[0];
    const content = choice?.delta?.content ?? choice?.message?.content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      return content
        .map((part) => (typeof part === "object" && part && "text" in part ? String(part.text ?? "") : ""))
        .join("");
    }
  } catch {
    // Ignore keep-alives, comments, and partial/non-JSON payloads.
  }
  return "";
}

async function streamFromProvider(
  provider: Provider,
  messages: AssistantMessage[],
  locale: AssistantLocale,
  origin: string | null,
  context: AssistantPageContext
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey}`,
  };
  if (provider.baseUrl.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = origin ?? "https://kareem-ibrahem.vercel.app";
    headers["X-Title"] = "Kareem Ibrahem — Portfolio Assistant";
  }

  const upstream = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: "system", content: buildSystemPrompt(locale, context) }, ...messages],
      temperature: 0.3,
      max_tokens: 600,
      stream: true,
    }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    throw new Error(`${provider.label} responded ${upstream.status}: ${detail.slice(0, 280)}`);
  }

  const contentType = upstream.headers.get("content-type") ?? "";

  // Some gateways ignore `stream: true` and return a regular JSON completion.
  if (contentType.includes("application/json")) {
    const json = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    const text = typeof content === "string" ? content.trim() : "";
    if (!text) throw new Error(`${provider.label} returned an empty response`);
    return new Response(text, { headers: textHeaders("ai") });
  }

  if (!upstream.body) throw new Error(`${provider.label} returned no response body`);

  const encoder = new TextEncoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const decoder = new TextDecoder();
      let buffer = "";
      let sentAny = false;

      const emitPayload = (payload: string) => {
        const delta = extractDelta(payload);
        if (delta) {
          sentAny = true;
          controller.enqueue(encoder.encode(delta));
        }
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            emitPayload(payload);
          }
        }

        // Flush any trailing data line without a newline.
        const tail = (buffer + decoder.decode()).trim();
        if (tail.startsWith("data:")) {
          const payload = tail.slice(5).trim();
          if (payload && payload !== "[DONE]") emitPayload(payload);
        }

        if (!sentAny) {
          throw new Error(`${provider.label} stream finished without content`);
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      } finally {
        reader.releaseLock();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      ...textHeaders("ai"),
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: Request) {
  const key = clientKey(request);
  if (isRateLimited(key)) {
    return new Response(
      "تم إرسال عدد كبير من الرسائل خلال وقت قصير — يُرجى الانتظار دقيقة ثم المحاولة مرة أخرى. / Too many messages — please wait a minute and try again.",
      { status: 429, headers: textHeaders("rate-limited") }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON body.", { status: 400, headers: textHeaders("error") });
  }

  const payload = (body ?? {}) as { messages?: unknown; locale?: unknown; context?: unknown };

  if (!Array.isArray(payload.messages)) {
    return new Response("`messages` must be an array.", { status: 400, headers: textHeaders("error") });
  }

  const messages: AssistantMessage[] = [];
  let totalChars = 0;

  for (const item of payload.messages.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== "object") continue;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;
    const text = content.trim().slice(0, MAX_CONTENT_CHARS);
    if (!text) continue;
    totalChars += text.length;
    if (totalChars > MAX_CONTEXT_CHARS) break;
    messages.push({ role, content: text });
  }

  // Conversation should start with a user turn and end with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();

  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") {
    return new Response("The last message must come from the user.", {
      status: 400,
      headers: textHeaders("error"),
    });
  }

  const locale: AssistantLocale = payload.locale === "en" ? "en" : "ar";
  const rawContext =
    payload.context && typeof payload.context === "object"
      ? (payload.context as { path?: unknown; focusProject?: unknown; section?: unknown })
      : {};
  const context: AssistantPageContext = {
    path: typeof rawContext.path === "string" ? rawContext.path.slice(0, 120) : undefined,
    focusProject:
      typeof rawContext.focusProject === "string" ? rawContext.focusProject.slice(0, 60) : undefined,
    section: typeof rawContext.section === "string" ? rawContext.section.slice(0, 40) : undefined,
  };
  const provider = resolveProvider();

  // No API key configured → answer locally from the portfolio knowledge base.
  if (!provider) {
    return new Response(localAnswer(last.content, locale, context), { headers: textHeaders("local") });
  }

  try {
    return await streamFromProvider(provider, messages, locale, request.headers.get("origin"), context);
  } catch (error) {
    // Log the provider failure server-side, but keep the visitor experience graceful.
    console.error("[assistant] provider request failed:", error);
    return new Response(localAnswer(last.content, locale, context), { headers: textHeaders("fallback") });
  }
}
