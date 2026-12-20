"use client";

import { useState } from "react";
import QuoteDialog from "@/components/QuoteDialog";
import type { QuoteReference } from "@/lib/quote";

export default function QuoteModal({
  label = "Get a quote",
  className = "vf-btn",
  lane,
  reference,
  defaultMessage,
  onOpen,
}: {
  label?: string;
  className?: string;
  /** Lane to pre-select when the form opens, for example from a work tile. */
  lane?: string;
  /** Film reference to attach and prefill when the form opens. */
  reference?: QuoteReference | null;
  /** Message to start with, for example a scope summary from the brief builder. */
  defaultMessage?: string;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);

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
      <QuoteDialog
        open={open}
        onClose={() => setOpen(false)}
        lane={lane}
        reference={reference}
        defaultMessage={defaultMessage}
      />
    </>
  );
}
