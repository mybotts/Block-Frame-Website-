"use client";

import Image from "next/image";
import { useState } from "react";
import ShowreelPlayer from "@/components/ShowreelPlayer";
import type { Showreel as ShowreelData } from "@/lib/showreel";

/**
 * The homepage showreel card: a lightweight poster and one play button. The
 * reel is mounted only after the click, so nothing is downloaded until the
 * visitor asks for it and no sound plays on its own. The open state can be
 * controlled from the hero buttons so the reel is one click away above the fold.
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
      <div className="showreel-card">
        <Image
          src={reel.poster}
          alt=""
          fill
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
        <span className="showreel-rec" aria-hidden="true">
          Rec
        </span>
        <button
          type="button"
          className="showreel-play"
          onClick={() => setOpen(true)}
          aria-label={"Play " + reel.label + ", " + reel.duration}
        >
          <span className="showreel-play-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
              <path d="M8 5.5v13l11-6.5-11-6.5z" />
            </svg>
          </span>
          <span className="showreel-play-text">Play showreel</span>
        </button>
      </div>

      {open ? (
        <ShowreelPlayer
          src={reel.src}
          poster={reel.poster}
          label={reel.label + " / " + reel.duration}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
