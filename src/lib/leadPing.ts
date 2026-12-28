/**
 * Lead ping: a short, detail-free email that says a new prospect filled the
 * quote form. The lead itself stays in Notion (Prospect Leads); the ping
 * carries no personal data.
 *
 * Sending is best effort. It never throws so a mail problem can never stop a
 * quote from being saved or reported to the visitor.
 *
 * Providers, in order:
 * 1. Resend, when RESEND_API_KEY is set (optional RESEND_FROM, LEAD_NOTIFY_TO).
 * 2. FormSubmit relay, no account needed: the first send makes FormSubmit mail
 *    a one-time activation link to the address; after that pings arrive.
 */

export type LeadPingResult = { sent: boolean; via: "resend" | "formsubmit" | "none" };

const DEFAULT_TO = "contact@blockframe.cloud";
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/";
const RESEND_ENDPOINT = "https://api.resend.com/emails";

export const LEAD_PING_SUBJECT = "New quote form submission on blockframe.cloud";

/** Deliberately generic: no name, email, lane or message from the lead. */
export function leadPingMessage(): string {
  return "A new prospect just filled the quote form on blockframe.cloud. The details are in Notion, Prospect Leads.";
}

function recipients(env: Record<string, string | undefined>): string[] {
  return (env.LEAD_NOTIFY_TO || DEFAULT_TO)
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function sendLeadPing(
  options: {
    fetchImpl?: typeof fetch;
    env?: Record<string, string | undefined>;
  } = {}
): Promise<LeadPingResult> {
  const env = options.env ?? process.env;
  const doFetch = options.fetchImpl ?? fetch;
  const to = recipients(env);
  if (to.length === 0) return { sent: false, via: "none" };

  // 1) Resend, when a key is configured.
  if (env.RESEND_API_KEY) {
    try {
      const res = await doFetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.RESEND_FROM || "BlockFrame Labs <onboarding@resend.dev>",
          to,
          subject: LEAD_PING_SUBJECT,
          text: leadPingMessage(),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return { sent: true, via: "resend" };
      console.error("Lead ping via Resend failed:", res.status);
      return { sent: false, via: "resend" };
    } catch (error) {
      console.error("Lead ping via Resend errored:", error instanceof Error ? error.message : error);
      return { sent: false, via: "resend" };
    }
  }

  // 2) FormSubmit relay, no account or key needed.
  try {
    const res = await doFetch(FORMSUBMIT_ENDPOINT + encodeURIComponent(to[0]), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // FormSubmit refuses requests that do not look like they come from a web page.
        Origin: "https://www.blockframe.cloud",
        Referer: "https://www.blockframe.cloud/",
      },
      body: JSON.stringify({
        _subject: LEAD_PING_SUBJECT,
        _template: "basic",
        _captcha: "false",
        message: leadPingMessage(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { sent: true, via: "formsubmit" };
    console.error("Lead ping via FormSubmit failed:", res.status);
    return { sent: false, via: "formsubmit" };
  } catch (error) {
    console.error("Lead ping via FormSubmit errored:", error instanceof Error ? error.message : error);
    return { sent: false, via: "formsubmit" };
  }
}
