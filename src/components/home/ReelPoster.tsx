"use client";

import Image from "next/image";
import { useState } from "react";
import WorkLightbox from "@/components/WorkLightbox";
import { laneName, type WorkItem } from "@/lib/work";

/**
 * One card in the homepage work reel: the poster, the client or spec label,
 * and the cut's details. Clicking opens the same full player as /work.
 */
export default function ReelPoster({
  item,
  items,
}: {
  item: WorkItem;
  /** The set this card sits in, so the full player can step through it. */
  items: WorkItem[];
}) {
  const [open, setOpen] = useState(false);
  const startIndex = Math.max(
    0,
    items.findIndex((entry) => entry.id === item.id)
  );
  const meta = [laneName(item.lane), item.duration, item.note]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <article className="film-poster" data-poster>
        <button
          type="button"
          className="film-poster-open"
          onClick={() => setOpen(true)}
          aria-label={"Play " + item.title}
        >
          <span className="film-poster-art" aria-hidden="true">
            {item.poster ? (
              /* The posters are tiny local files and the reel is pinned, so they
                 load as they are, without the optimizer or lazy loading. */
              <Image
                src={item.poster}
                alt=""
                fill
                unoptimized
                loading="eager"
                className="object-cover"
              />
            ) : null}
          </span>
          <span className="film-poster-tag" data-kind={item.kind}>
            {item.kind === "client" ? "Client work" : "Spec"}
          </span>
          <span className="film-poster-wm" aria-hidden="true">
            BlockFrame Labs
          </span>
          <span className="film-poster-play" aria-hidden="true" />
          <span className="film-poster-meta">
            <small>{meta}</small>
            <h3>{item.title}</h3>
          </span>
        </button>
      </article>

      {open ? (
        <WorkLightbox items={items} startIndex={startIndex} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
