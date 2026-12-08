"use client";

import { useState } from "react";
import { lanes } from "@/lib/work";

type Status = "idle" | "sending" | "sent" | "error";

export default function QuoteForm({
  lane: laneProp,
  onLaneChange,
}: {
  /** Lane picked elsewhere on the page, for example from a lane card. */
  lane?: string;
  onLaneChange?: (value: string) => void;
} = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [laneState, setLaneState] = useState("");
  const lane = laneProp ?? laneState;
  const setLane = onLaneChange ?? setLaneState;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    workspace: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name) {
      setStatus("error");
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }
    if (!message) {
      setStatus("error");
      setError("Please tell us briefly what needs cutting and your deadline.");
      return;
    }

    setStatus("sending");

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("_hp") as HTMLInputElement | null)?.value ?? "";
    const laneLine = lane ? `Lane: ${lane}\n\n` : "";

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          workspace: formData.workspace.trim(),
          message: `${laneLine}${message}`,
          _hp: honeypot,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        setFormData({ name: "", email: "", workspace: "", message: "" });
        setLane("");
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
