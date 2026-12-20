"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QuoteDialog from "@/components/QuoteDialog";
import { laneName, type WorkItem } from "@/lib/work";
import { referenceFromItem } from "@/lib/quote";

/** Full player for a work tile, with previous and next through the set and a
 *  quote action for the film on screen. Rendered into document.body so the
 *  nav's backdrop-filter cannot trap the fixed overlay. */
export default function WorkLightbox({
  items,
  startIndex,
  onClose,
}: {
  items: WorkItem[];
  startIndex: number;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(startIndex);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const item = items[index] ?? items[0];
  const hasMany = items.length > 1;
  const reference = referenceFromItem(item);

  const step = useCallback(
    (delta: number) => {
      setEnded(false);
      setIndex((current) => (current + delta + items.length) % items.length);
    },
    [items.length]
  );

  // The click that opened the player is the user gesture, so playback can
  // start here. If a browser still refuses, the controls stay visible.
  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [index]);

  // Mount and unmount: lock the page behind the player, focus the panel, and
  // hand focus back to the tile that opened it.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      // A click lands on the tile's inner video, so hand focus to the tile itself.
      const target =
        opener?.closest<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])') ?? opener;
      target?.focus?.();
    };
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    const focusable = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'button:not([disabled]), video[controls], a[href], [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    const onKeyDown = (event: KeyboardEvent) => {
      // While the quote form is open it owns the keyboard.
      if (quoteOpen) return;

      if (event.key === "Escape") {
        onClose();
        return;
      }

      // Keep Tab inside the player; otherwise focus walks into the page behind it.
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
        return;
      }

      if (!hasMany) return;
      // Arrow keys belong to the video's own controls while the video has focus.
      if (event.target instanceof HTMLVideoElement) return;
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, step, hasMany, quoteOpen]);

  const meta = [laneName(item.lane), item.duration, item.note].filter(Boolean).join(" · ");

  const navButton =
    "inline-flex min-h-[2.75rem] items-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70";

  const quoteButton =
    "inline-flex min-h-[2.75rem] items-center rounded-full border border-[#f0a44a]/70 bg-[#f0a44a]/10 px-4 text-xs font-semibold text-white transition hover:bg-[#f0a44a] hover:text-[#1a1206] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0a44a] sm:px-5 sm:text-sm";

  const openQuote = () => {
    videoRef.current?.pause();
    setQuoteOpen(true);
  };

  const replay = () => {
    const video = videoRef.current;
    if (!video) return;
    setEnded(false);
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          ref={panelRef}
          tabIndex={-1}
          className="flex max-h-[calc(100vh-2rem)] w-full max-w-4xl flex-col gap-4 overflow-y-auto outline-none"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="min-w-0 pt-2 text-xs uppercase tracking-[0.14em] text-white/70">{meta}</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={openQuote} className={quoteButton}>
                Get a quote for a similar project
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the video"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:text-white"
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  &times;
                </span>
              </button>
            </div>
          </div>

          <video
            key={item.src}
            ref={videoRef}
            className="mx-auto max-h-[calc(100vh-15rem)] w-auto rounded-lg bg-black"
            controls
            autoPlay
            playsInline
            poster={item.poster}
            onEnded={() => setEnded(true)}
            onPlay={() => setEnded(false)}
          >
            <source src={item.src} type="video/mp4" />
          </video>

          {ended ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.06] p-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  Want a cut like this for your footage?
                </p>
                <p className="text-xs leading-5 text-white/70">
                  The quote form opens with {item.title} attached as the reference. Clear it there
                  if it is not the one you mean.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={replay} className={navButton}>
                  Replay
                </button>
                <button type="button" onClick={openQuote} className={quoteButton}>
                  Get a quote for a similar project
                </button>
              </div>
            </div>
          ) : null}

          {hasMany ? (
            <div className="flex items-center justify-between gap-4">
              <button type="button" onClick={() => step(-1)} aria-label="Previous video" className={navButton}>
                Previous
              </button>
              <span className="text-xs uppercase tracking-[0.14em] text-white/60">
                {index + 1} / {items.length}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next video" className={navButton}>
                Next
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <QuoteDialog
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        lane={laneName(item.lane)}
        reference={reference}
        heading="Get a quote for a similar project"
        copy={
          "We attach " +
          item.title +
          " as the reference so the quote matches the cut. Edit it or clear it below if it is not the one you mean."
        }
      />
    </>,
    document.body
  );
}
