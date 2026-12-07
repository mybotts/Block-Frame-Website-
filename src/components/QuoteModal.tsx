"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QuoteForm from "@/components/QuoteForm";

export default function QuoteModal({
  label = "Get a quote",
  className = "vf-btn",
  onOpen,
}: {
  label?: string;
  className?: string;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
        className={className}
      >
        {label}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Request a quote"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={panelRef}
            tabIndex={-1}
            className="vf-card relative max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto p-6 outline-none sm:p-8"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the quote form"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-text-secondary transition hover:text-text-primary"
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                &times;
              </span>
            </button>
            <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Tell us what needs cutting.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-text-secondary">
              Send the goal, the footage, and the deadline. We reply with scope, price, and
              turnaround.
            </p>
            <div className="mt-6">
              <QuoteForm />
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
