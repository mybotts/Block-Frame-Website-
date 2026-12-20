"use client";

import { useState } from "react";
import { lanes } from "@/lib/work";
import { buildLeadPayload, validateQuote, type QuoteReference } from "@/lib/quote";

type Status = "idle" | "sending" | "sent" | "error";

export default function QuoteForm({
  lane: laneProp,
  onLaneChange,
  reference: referenceProp,
  onReferenceChange,
  initialMessage,
}: {
  /** Lane picked elsewhere on the page, for example from a lane card. */
  lane?: string;
  onLaneChange?: (value: string) => void;
  /** Film picked elsewhere, for example from the video player. */
  reference?: QuoteReference | null;
  onReferenceChange?: (value: QuoteReference | null) => void;
  /** Message to start with, for example a scope summary from the brief builder. */
  initialMessage?: string;
} = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [laneState, setLaneState] = useState("");
  const lane = laneProp ?? laneState;
  const setLane = onLaneChange ?? setLaneState;
  const [referenceState, setReferenceState] = useState<QuoteReference | null>(referenceProp ?? null);
  const reference = onReferenceChange ? referenceProp ?? null : referenceState;
  const setReference = onReferenceChange ?? setReferenceState;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    workspace: "",
    message: initialMessage ?? "",
  });

  const updateReference = (patch: Partial<QuoteReference>) => {
    if (!reference) return;
    setReference({ ...reference, ...patch });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validationError = validateQuote({
      name: formData.name,
      email: formData.email,
      message: formData.message,
      reference,
    });
    if (validationError) {
      setStatus("error");
      setError(validationError);
      return;
    }

    setStatus("sending");

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("_hp") as HTMLInputElement | null)?.value ?? "";

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          buildLeadPayload({
            name: formData.name,
            email: formData.email,
            workspace: formData.workspace,
            message: formData.message,
            lane,
            reference,
            honeypot,
          })
        ),
      });

      if (res.ok) {
        setStatus("sent");
        setFormData({ name: "", email: "", workspace: "", message: "" });
        setLane("");
        setReference(null);
      } else {
        setStatus("error");
        setError("That did not go through. Try again, or email contact@blockframe.cloud.");
      }
    } catch {
      setStatus("error");
      setError("That did not go through. Try again, or email contact@blockframe.cloud.");
    }
  };

  if (status === "sent") {
    return (
      <div className="vf-card p-8">
        <h3 className="text-2xl font-bold text-text-primary">Request received.</h3>
        <p className="mt-3 text-text-secondary">
          We will reply with scope, price, and turnaround.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm font-semibold text-primary-light"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
      <div className="absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="_hp" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-text-secondary">
          Name
          <input
            required
            className="vf-input"
            placeholder="Your name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-text-secondary">
          Email
          <input
            required
            type="email"
            className="vf-input"
            placeholder="you@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-text-secondary">
          Company or channel
          <input
            className="vf-input"
            placeholder="Optional"
            value={formData.workspace}
            onChange={(e) => setFormData({ ...formData, workspace: e.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-text-secondary">
          Lane
          <select
            className="vf-input"
            value={lane}
            onChange={(e) => setLane(e.target.value)}
          >
            <option value="">Not sure yet</option>
            {lanes.map((lane) => (
              <option key={lane.id} value={lane.name}>
                {lane.name}
              </option>
            ))}
            <option value="Something else">Something else</option>
          </select>
        </label>
      </div>

      {reference ? (
        <fieldset className="rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-semibold text-text-primary">Reference film</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Reference title
              <input
                className="vf-input"
                value={reference.title}
                onChange={(e) => updateReference({ title: e.target.value })}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Reference link
              <input
                className="vf-input"
                type="text"
                inputMode="url"
                value={reference.url}
                onChange={(e) => updateReference({ url: e.target.value })}
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="max-w-md text-xs leading-5 text-text-muted">
              Sent with the request so the quote matches this cut. Edit it or clear it if it is not
              the one you mean.
            </p>
            <button
              type="button"
              onClick={() => setReference(null)}
              className="text-xs font-semibold text-text-secondary underline decoration-border-hover underline-offset-4 transition hover:text-text-primary"
            >
              Clear reference
            </button>
          </div>
        </fieldset>
      ) : null}

      <label className="grid gap-2 text-sm font-medium text-text-secondary">
        What needs cutting, and by when?
        <textarea
          required
          rows={5}
          className="vf-input resize-none"
          placeholder="The footage you have, where it will run, the goal of the cut, and your deadline."
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
        />
      </label>

      {status === "error" && (
        <p role="alert" className="text-sm font-medium text-primary-light">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="vf-btn disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Request a quote"}
        </button>
      </div>
    </form>
  );
}
