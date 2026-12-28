import test from "node:test";
import assert from "node:assert/strict";
import {
  LEAD_PING_SUBJECT,
  leadPingMessage,
  sendLeadPing,
} from "../src/lib/leadPing";

function fakeFetch(ok: boolean, calls: Array<{ url: string; init: RequestInit }>): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init || {} });
    return { ok, status: ok ? 200 : 502, text: async () => "{}" } as Response;
  }) as unknown as typeof fetch;
}

test("the ping message carries no lead details", () => {
  const message = leadPingMessage();
  assert.ok(message.includes("quote form"));
  assert.ok(message.includes("Notion"));
  assert.equal(message.includes("@"), false);
  assert.equal(/name|email|phone|workspace/i.test(message), false);
});

test("without a provider key the ping goes through the FormSubmit relay", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const result = await sendLeadPing({ fetchImpl: fakeFetch(true, calls), env: {} });
  assert.deepEqual(result, { sent: true, via: "formsubmit" });
  assert.equal(calls.length, 1);
  assert.ok(calls[0].url.startsWith("https://formsubmit.co/ajax/contact%40blockframe.cloud"));
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(body._subject, LEAD_PING_SUBJECT);
  assert.equal(body.message, leadPingMessage());
});

test("LEAD_NOTIFY_TO overrides the relay recipient", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  await sendLeadPing({
    fetchImpl: fakeFetch(true, calls),
    env: { LEAD_NOTIFY_TO: "alerts@example.com" },
  });
  assert.ok(calls[0].url.endsWith("/alerts%40example.com"));
});

test("a Resend key switches the ping to Resend", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const result = await sendLeadPing({
    fetchImpl: fakeFetch(true, calls),
    env: {
      RESEND_API_KEY: "re_test_key",
      LEAD_NOTIFY_TO: "alerts@example.com",
      RESEND_FROM: "BlockFrame Labs <leads@blockframe.cloud>",
    },
  });
  assert.deepEqual(result, { sent: true, via: "resend" });
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer re_test_key");
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(body.subject, LEAD_PING_SUBJECT);
  assert.deepEqual(body.to, ["alerts@example.com"]);
  assert.equal(body.from, "BlockFrame Labs <leads@blockframe.cloud>");
  assert.equal(body.text, leadPingMessage());
});

test("a failed send is reported, not thrown", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const result = await sendLeadPing({ fetchImpl: fakeFetch(false, calls), env: {} });
  assert.deepEqual(result, { sent: false, via: "formsubmit" });
});
