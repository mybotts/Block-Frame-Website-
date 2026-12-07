"use client";

import { useRef, useState } from "react";
import { laneName, type WorkItem } from "@/lib/work";
import WorkLightbox from "@/components/WorkLightbox";

/**
 * The video is the card: a 9:16 tile with no player chrome and no text block
 * underneath. It plays muted on hover and opens a full player on click.
 */
export default function WorkCard({
  item,
  items,
}: {
  item: WorkItem;
  /** The set this tile sits in, so the full player can step through it. */
  items?: WorkItem[];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const list = items && items.length > 0 ? items : [item];
  const startIndex = Math.max(
    0,
    list.findIndex((entry) => entry.id === item.id)
  );

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  };

  const stop = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  const meta = [laneName(item.lane), item.duration, item.note].filter(Boolean).join(" · ");

  return (
    <>
      <article className="work-tile">
        <button
          type="button"
          className="work-tile-open"
          onClick={() => setOpen(true)}
          onMouseEnter={play}
          onMouseLeave={stop}
          aria-label={"Play " + item.title}
        >
          {item.aspect === "16:9" && item.poster ? (
            <span
              className="work-tile-backdrop"
              style={{ backgroundImage: "url(" + item.poster + ")" }}
              aria-hidden="true"
            />
          ) : null}
          <video
            ref={videoRef}
            className={item.aspect === "16:9" ? "work-tile-video is-wide" : "work-tile-video"}
            muted
            loop
            playsInline
            preload="metadata"
            poster={item.poster}
            aria-hidden="true"
            tabIndex={-1}
          >
            <source src={item.src} type="video/mp4" />
          </video>
          <span className="work-tile-shade" aria-hidden="true" />
          <span className="work-tile-badge" data-kind={item.kind}>
            {item.kind === "client" ? "Client work" : "Spec"}
          </span>
          <span className="work-tile-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M8 5.5v13l11-6.5-11-6.5z" />
            </svg>
          </span>
          <span className="work-tile-label">
            <span className="work-tile-meta">{meta}</span>
            <span className="work-tile-name">{item.title}</span>
          </span>
        </button>
      </article>

      {open ? (
        <WorkLightbox items={list} startIndex={startIndex} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
