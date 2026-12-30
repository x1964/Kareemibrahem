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

/** Sends a contact message through the site's /api/contact relay. */
export async function submitContact(payload: ContactPayload): Promise<ContactResult> {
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
