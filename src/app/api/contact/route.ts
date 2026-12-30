import { NextResponse } from "next/server";
import { site } from "@/lib/site";

/**
 * Server-side contact endpoint for the single project intake form at /start.
 * Delivers mail straight to the owner's inbox and never exposes private keys
 * to the browser.
 *
 * The /start form first posts directly from the visitor's browser to Web3Forms
 * when its public access key is configured (Web3Forms sits behind Cloudflare,
 * which can challenge server-to-server Node requests). If that is unavailable
 * or fails, the form falls back to this relay:
 *
 *   1. Resend        — RESEND_API_KEY (+ optional CONTACT_FROM_EMAIL)
 *   2. Web3Forms     — WEB3FORMS_ACCESS_KEY (or NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY)
 *   3. FormSubmit    — zero-config relay; needs one-time activation from the
 *                      owner's inbox (disable with CONTACT_FORM_FORMSUBMIT=off)
 * Each provider gets one retry on transient failures. Without any working
 * provider the endpoint answers 503/502 and the form shows the animated
 * apology card with the owner's phone / WhatsApp / e-mail as instant fallbacks.
 */

export const maxDuration = 30;

const MAX_NAME = 100;
const MAX_EMAIL = 320;
const MAX_MESSAGE = 5000;
const MAX_SUBJECT = 160;
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;
const RATE_LIMIT_MAX = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROVIDER_TIMEOUT_MS = 9_000;
const PROVIDER_RETRIES = 1;
const RETRY_DELAY_MS = 300;

type ContactMessage = {
  name: string;
  email: string;
  message: string;
  subject: string;
};

type Provider = {
  name: "resend" | "web3forms" | "formsubmit";
  send: (message: ContactMessage, request: Request) => Promise<void>;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function singleLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function messageText(message: ContactMessage): string {
  return [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    "",
    message.message,
    "",
    "—",
    "Sent from the portfolio contact form.",
  ].join("\n");
}

function messageHtml(message: ContactMessage): string {
  const name = escapeHtml(message.name);
  const email = escapeHtml(message.email);
  const body = escapeHtml(message.message).replace(/\r?\n/g, "<br />");
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
      <tr>
        <td style="padding:24px 28px;border-bottom:1px solid #eef0f3;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6b7280;">New portfolio message</p>
          <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#111827;">${escapeHtml(message.subject)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 28px 8px;">
          <p style="margin:0 0 4px;font-size:12px;color:#6b7280;">From</p>
          <p style="margin:0 0 16px;font-size:15px;font-weight:600;color:#111827;">${name}</p>
          <p style="margin:0 0 4px;font-size:12px;color:#6b7280;">Email</p>
          <p style="margin:0 0 20px;font-size:15px;"><a href="mailto:${email}" style="color:#15803d;text-decoration:none;font-weight:600;">${email}</a></p>
          <p style="margin:0 0 8px;font-size:12px;color:#6b7280;">Message</p>
          <div style="margin:0;padding:16px 18px;border-radius:12px;background:#f8faf9;border:1px solid #e7ede9;font-size:15px;line-height:1.7;color:#111827;">${body}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 28px 24px;font-size:12px;color:#9ca3af;">
          Reply directly to this email to answer ${name}.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function formSubmitOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin && /^https?:\/\//i.test(origin)) return origin.replace(/\/+$/, "");
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host");
  if (host) return `${proto || "https"}://${host}`;
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://kareem-ibrahem.vercel.app").replace(/\/+$/, "");
}

function resolveProviders(): Provider[] {
  const providers: Provider[] = [];

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    providers.push({
      name: "resend",
      async send(message) {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL?.trim() || "Kareem Ibrahem <onboarding@resend.dev>",
            to: [site.email],
            reply_to: message.email,
            subject: message.subject,
            text: messageText(message),
            html: messageHtml(message),
          }),
          signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
          cache: "no-store",
        });
        if (!res.ok) {
          const detail = (await res.text().catch(() => "")).slice(0, 200);
          throw new Error(`Resend responded ${res.status}: ${detail}`);
        }
      },
    });
  }

  const web3Key = (
    process.env.WEB3FORMS_ACCESS_KEY || process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
  )?.trim();
  if (web3Key) {
    providers.push({
      name: "web3forms",
      async send(message, request) {
        const origin = formSubmitOrigin(request);
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Origin: origin,
            Referer: `${origin}/start`,
          },
          body: JSON.stringify({
            access_key: web3Key,
            subject: message.subject,
            from_name: message.name,
            email: message.email,
            replyto: message.email,
            message: messageText(message),
            botcheck: "",
          }),
          signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
        if (!res.ok || !data?.success) {
          throw new Error(`Web3Forms rejected: ${res.status} ${data?.message ?? ""}`.trim());
        }
      },
    });
  }

  if (process.env.CONTACT_FORM_FORMSUBMIT?.trim().toLowerCase() !== "off") {
    providers.push({
      name: "formsubmit",
      async send(message, request) {
        const origin = formSubmitOrigin(request);
        const res = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(site.email)}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Origin: origin,
              Referer: `${origin}/`,
            },
            body: JSON.stringify({
              name: message.name,
              email: message.email,
              message: message.message,
              _subject: message.subject,
              _replyto: message.email,
              _template: "table",
              _captcha: "false",
            }),
            signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
            cache: "no-store",
          }
        );
        const data = (await res.json().catch(() => null)) as
          | { success?: boolean | string; message?: string }
          | null;
        const ok = res.ok && (data?.success === true || data?.success === "true");
        if (!ok) {
          throw new Error(
            `FormSubmit rejected: ${res.status} ${data?.message ?? ""}`.trim()
          );
        }
      },
    });
  }

  return providers;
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
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function fail(code: string, status: number) {
  return NextResponse.json(
    { ok: false, code },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  if (isRateLimited(clientKey(request))) {
    return fail("rate_limited", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid", 400);
  }

  const payload = (body ?? {}) as {
    name?: unknown;
    email?: unknown;
    message?: unknown;
    subject?: unknown;
    website?: unknown;
  };

  // Honeypot: bots that fill the hidden field get a silent success.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  const name = typeof payload.name === "string" ? singleLine(payload.name).slice(0, MAX_NAME) : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase().slice(0, MAX_EMAIL) : "";
  const message = typeof payload.message === "string" ? payload.message.trim().slice(0, MAX_MESSAGE) : "";

  if (!name || name.length < 2 || !email || !message || message.length < 2) {
    return fail("invalid", 400);
  }
  if (!EMAIL_RE.test(email)) {
    return fail("invalid", 400);
  }

  const requestedSubject =
    typeof payload.subject === "string" ? singleLine(payload.subject).slice(0, MAX_SUBJECT) : "";
  const subject = requestedSubject || `Portfolio inquiry from ${name}`;

  const providers = resolveProviders();
  if (providers.length === 0) {
    return fail("not_configured", 503);
  }

  const failures: string[] = [];
  for (const provider of providers) {
    let lastError: unknown;
    for (let attempt = 0; attempt <= PROVIDER_RETRIES; attempt++) {
      try {
        await provider.send({ name, email, message, subject }, request);
        console.info(`[contact] delivered via ${provider.name}`);
        return NextResponse.json(
          { ok: true },
          { headers: { "Cache-Control": "no-store" } }
        );
      } catch (error) {
        lastError = error;
        const timedOut = error instanceof Error && error.name === "TimeoutError";
        if (timedOut || attempt === PROVIDER_RETRIES) break;
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
    failures.push(
      `${provider.name}: ${lastError instanceof Error ? lastError.message : String(lastError)}`
    );
  }

  console.error(`[contact] all providers failed — ${failures.join(" | ")}`);
  return fail("send_failed", 502);
}
