import { workItems, type WorkItem } from "./work";

/** Public origin used for reference links. */
export const SITE_URL = "https://www.blockframe.cloud";

/** A film an enquiry is about. The id is always one of the ids in workItems. */
export type QuoteReference = {
  id: string;
  title: string;
  url: string;
};

/** The /work link for a film, anchored on its lane. */
export function referenceUrl(item: WorkItem): string {
  return SITE_URL + "/work#" + item.lane;
}

export function referenceFromItem(item: WorkItem): QuoteReference {
  return { id: item.id, title: item.title, url: referenceUrl(item) };
}

/** Look up a reference by item id. Unknown or empty ids return null. */
export function referenceFromId(id: string | null | undefined): QuoteReference | null {
  if (!id) return null;
  const item = workItems.find((entry) => entry.id === id);
  return item ? referenceFromItem(item) : null;
}

export function isValidReferenceId(id: string | null | undefined): boolean {
  return Boolean(id && workItems.some((entry) => entry.id === id));
}

/**
 * The message stored with the lead: lane, then the validated reference (title,
 * link and item id), then the visitor's own text.
 */
export function buildQuoteMessage({
  message,
  lane,
  reference,
}: {
  message: string;
  lane?: string;
  reference?: QuoteReference | null;
}): string {
  let body = "";
  const cleanLane = (lane ?? "").trim();
  if (cleanLane) body += "Lane: " + cleanLane + "\n\n";
  if (reference && isValidReferenceId(reference.id)) {
    const title = reference.title.trim() || reference.id;
    const url = reference.url.trim();
    body += "Reference: " + title + (url ? " (" + url + ")" : "") + "\n";
    body += "Reference ID: " + reference.id + "\n\n";
  }
  return body + message;
}

/** Fields posted to /api/leads. Mirrors what the route reads. */
export type LeadPayload = {
  name: string;
  email: string;
  workspace: string;
  message: string;
  _hp: string;
};

export function buildLeadPayload({
  name,
  email,
  workspace,
  message,
  lane,
  reference,
  honeypot = "",
}: {
  name: string;
  email: string;
  workspace: string;
  message: string;
  lane?: string;
  reference?: QuoteReference | null;
  honeypot?: string;
}): LeadPayload {
  return {
    name: name.trim(),
    email: email.trim(),
    workspace: workspace.trim(),
    message: buildQuoteMessage({ message: message.trim(), lane, reference }),
    _hp: honeypot,
  };
}

/** Returns an error message, or an empty string when the enquiry can be sent. */
export function validateQuote({
  name,
  email,
  message,
  reference,
}: {
  name: string;
  email: string;
  message: string;
  reference?: QuoteReference | null;
}): string {
  if (!name.trim()) return "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Please enter a valid email address.";
  if (!message.trim()) return "Please tell us briefly what needs cutting and your deadline.";
  if (reference && !reference.title.trim()) return "Add a title for the reference, or clear it.";
  return "";
}
