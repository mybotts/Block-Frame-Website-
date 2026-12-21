"use client";

import Image from "next/image";
import { useState } from "react";
import ShowreelPlayer from "@/components/ShowreelPlayer";
import type { Showreel as ShowreelData } from "@/lib/showreel";

/**
 * The homepage showreel card: a lightweight poster and one play button. The
 * reel is mounted only after the click, so nothing is downloaded until the
 * visitor asks for it and no sound plays on its own. The whole poster is a single keyboard-accessible target.
 */
export default function Showreel({
  reel,
  open: openProp,
  onOpenChange,
}: {
  reel: ShowreelData;
  open?: boolean;
  onOpenChange?: (value: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = openProp ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <>
      <button
        type="button"
        className="showreel-card"
        onClick={() => setOpen(true)}
        aria-label={"Play " + reel.label + ", " + reel.duration}
      >
        <Image
          src={reel.poster}
          alt=""
          fill
          preload
          unoptimized
          sizes="(max-width: 768px) 100vw, 1184px"
          className="showreel-poster"
        />
        <span className="showreel-scrim" aria-hidden="true" />
        <span className="showreel-badge">
          {reel.label}
          <i aria-hidden="true">/</i>
          {reel.duration}
        </span>
        <span className="showreel-play">
          <span className="showreel-play-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
              <path d="M8 5.5v13l11-6.5-11-6.5z" />
            </svg>
          </span>
          <span className="showreel-play-text">Play showreel</span>
        </span>
      </button>

      {open ? (
        <ShowreelPlayer
          reel={reel}
          poster={reel.poster}
          label={reel.label + " / " + reel.duration}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
