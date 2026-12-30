export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  subject?: string;
  /** Honeypot field — real visitors leave it empty. */
  website?: string;
};

export type ContactErrorCode = "rate_limited" | "not_configured" | "invalid" | "send_failed" | "network";

export type ContactResult = { ok: true } | { ok: false; code: ContactErrorCode };

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

function messageText(payload: ContactPayload): string {
  return [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    "",
    payload.message,
    "",
    "—",
    "Sent from the portfolio contact form.",
  ].join("\n");
}

/**
 * Web3Forms access keys are public by design (made for browser submissions), so
 * the form posts directly from the visitor's browser first. Cloudflare in front
 * of Web3Forms can challenge server-to-server Node requests, while a real
 * browser goes straight through. Falls back to the server relay if needed.
 */
async function submitDirectToWeb3Forms(
  payload: ContactPayload,
  accessKey: string
): Promise<boolean> {
  try {
    const formData = new FormData();
    formData.append("access_key", accessKey);
    formData.append("subject", payload.subject || `Portfolio inquiry from ${payload.name}`);
    formData.append("from_name", payload.name);
    formData.append("email", payload.email);
    formData.append("replyto", payload.email);
    formData.append("message", messageText(payload));
    formData.append("botcheck", "");

    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(15_000),
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    return res.ok && data?.success === true;
  } catch {
    return false;
  }
}

/**
 * Sends a contact message. Prefers a direct browser → Web3Forms submission when
 * an access key is available, then falls back to the site's `/api/contact`
 * relay (Resend / Web3Forms / FormSubmit).
 */
export async function submitContact(
  payload: ContactPayload,
  web3formsKey?: string
): Promise<ContactResult> {
  // Honeypot filled: pretend success so bots don't retry.
  if (payload.website?.trim()) return { ok: true };

  const accessKey = (
    web3formsKey || process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
  )?.trim();
  if (accessKey && (await submitDirectToWeb3Forms(payload, accessKey))) {
    return { ok: true };
  }

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25_000),
    });
    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; code?: string }
      | null;
    if (res.ok && data?.ok) return { ok: true };
    if (data?.code === "rate_limited") return { ok: false, code: "rate_limited" };
    if (data?.code === "not_configured") return { ok: false, code: "not_configured" };
    if (data?.code === "invalid") return { ok: false, code: "invalid" };
    return { ok: false, code: "send_failed" };
  } catch {
    return { ok: false, code: "network" };
  }
}
