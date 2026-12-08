"use client";

import { useState } from "react";

type State = "idle" | "sending" | "done" | "error";

/** Email gate for the Iris download. The address goes to Kit, which sends the */
/** confirmation email that carries the download link. */
export default function IrisForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = email.trim();
    if (!address) return;

    setState("sending");
    setMessage("");

    const honeypot =
      (e.currentTarget.elements.namedItem("_hp") as HTMLInputElement | null)?.value ?? "";

    try {
      const res = await fetch("/api/iris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, _hp: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState("done");
        setMessage(data.message || "Check your inbox to confirm.");
      } else {
        setState("error");
        setMessage(data.error || "Something went wrong. Try again.");
      }
    } catch {
      setState("error");
      setMessage("Network error. Try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="vf-card p-6" role="status" aria-live="polite">
        <p className="vf-kicker">Almost there</p>
        <p className="mt-3 text-lg font-semibold text-text-primary">{message}</p>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          The link only works for you, so open it on the machine where you want to install Iris.
        </p>
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setMessage("");
          }}
          className="mt-5 text-sm font-semibold text-primary-light"
        >
          Use a different address
        </button>
      </div>
    );
  }

  return (
    <form className="vf-card grid gap-4 p-6" onSubmit={submit} noValidate>
      <div className="absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="_hp" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="grid gap-2 text-sm font-medium text-text-secondary">
        Email
        <input
          required
          type="email"
          className="vf-input"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <button type="submit" className="vf-btn w-full" disabled={state === "sending"}>
        {state === "sending" ? "Sending..." : "Send me the download"}
      </button>

      {state === "error" && (
        <p className="text-sm text-red-400" role="alert">
          {message}
        </p>
      )}

      <p className="text-xs leading-5 text-text-muted">
        We send a confirmation email and the download is in it. Use an address you can open.
      </p>
    </form>
  );
}
