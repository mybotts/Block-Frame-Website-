"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QuoteForm from "@/components/QuoteForm";
import type { QuoteReference } from "@/lib/quote";

/**
 * The quote form as a modal dialog: rendered into document.body, closed by
 * Escape, the close button or a backdrop click, Tab kept inside the panel,
 * page scroll locked, and focus handed back to whatever opened it.
 * Used by QuoteModal and by the video player's quote action.
 */
export default function QuoteDialog({
  open,
  onClose,
  lane: laneProp,
  reference: referenceProp,
  defaultMessage,
  heading = "Tell us what needs cutting.",
  copy = "Send the goal, the footage, and the deadline. We reply with scope, price, and turnaround.",
}: {
  open: boolean;
  onClose: () => void;
  /** Lane to pre-select when the dialog opens. */
  lane?: string;
  /** Film reference to attach and prefill when the dialog opens. */
  reference?: QuoteReference | null;
  /** Message to start with, for example a scope summary. */
  defaultMessage?: string;
  heading?: string;
  copy?: string;
}) {
  const [lane, setLane] = useState(laneProp ?? "");
  const [reference, setReference] = useState<QuoteReference | null>(referenceProp ?? null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    setLane(laneProp ?? "");
    setReference(referenceProp ?? null);

    const panel = panelRef.current;
    const focusable = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab" && panel) {
        const stops = focusable();
        if (stops.length === 0) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const outside = !active || !panel.contains(active) || active === panel;
        if (event.shiftKey) {
          if (outside || active === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (outside || active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      const opener = openerRef.current;
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
    // The dialog seeds its fields when it opens; prop changes while open do not reset typed input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Request a quote"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="vf-card relative max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto p-6 outline-none sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the quote form"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-text-secondary transition hover:text-text-primary"
        >
          <span aria-hidden="true" className="text-2xl leading-none">
            &times;
          </span>
        </button>
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {heading}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary">{copy}</p>
        <div className="mt-6">
          <QuoteForm
            lane={lane}
            onLaneChange={setLane}
            reference={reference}
            onReferenceChange={setReference}
            initialMessage={defaultMessage}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
