"use client";

import { useEffect, useRef, useState } from "react";
import { initialQuality, type Showreel, type Quality } from "@/lib/showreel";
import { createPortal } from "react-dom";

/**
 * Full-screen player for the showreel. It mounts only after the visitor clicks
 * play, so the video is never fetched before it is asked for and nothing plays
 * with sound on its own. Escape, the close button or a click on the backdrop
 * closes it; focus returns to whatever opened it. "Full screen" asks the
 * browser for native fullscreen while the overlay already fills the viewport.
 */
export default function ShowreelPlayer({
  reel,
  poster,
  label,
  onClose,
}: {
  reel: Showreel;
  poster: string;
  label: string;
  onClose: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Mounted only after a visitor activates the poster.
  const [quality, setQuality] = useState<Quality>(() =>
    initialQuality(window.innerWidth, (navigator as Navigator & {
      connection?: Parameters<typeof initialQuality>[1];
    }).connection)
  );
  const [notice, setNotice] = useState("");
  const resume = useRef({ time: 0, play: true });

  const changeQuality = (next: Quality) => {
    const video = videoRef.current;
    if (video && video.readyState >= 1) {
      resume.current = { time: video.currentTime, play: !video.paused || Boolean(video.error) };
    }
    setNotice("");
    setQuality(next);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let timer: number | undefined;
    const ready = () => {
      window.clearTimeout(timer);
      setNotice("");
    };
    const fallback = () => {
      if (quality !== "480p") {
        if (video.currentTime > 0) resume.current.time = video.currentTime;
        resume.current.play = true;
        setQuality("480p");
      } else {
        setNotice(video.error ? "Playback failed. Try another quality." : "Buffering…");
      }
    };
    const waiting = () => {
      window.clearTimeout(timer);
      if (!video.paused) {
        setNotice("Loading reel…");
        timer = window.setTimeout(fallback, 4500);
      }
    };
    const seek = () => {
      if (resume.current.time > 0) video.currentTime = resume.current.time;
    };
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("waiting", waiting);
    video.addEventListener("playing", ready);
    video.addEventListener("pause", ready);
    video.addEventListener("error", fallback);
    video.src = reel.sources[quality];
    if (resume.current.play) {
      void video.play().catch((error: DOMException) => {
        if (error.name === "NotAllowedError") ready();
      });
      waiting();
    }
    return () => {
      window.clearTimeout(timer);
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("waiting", waiting);
      video.removeEventListener("playing", ready);
      video.removeEventListener("pause", ready);
      video.removeEventListener("error", fallback);
    };
  }, [quality, reel]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stageRef.current?.focus({ preventScroll: true });

    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // In native fullscreen the browser leaves fullscreen first.
        if (document.fullscreenElement) return;
        onClose();
        return;
      }
      if (event.key === "Tab" && shellRef.current) {
        const panel = shellRef.current;
        const stops = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), select, video[controls], a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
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

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      document.body.style.overflow = previousOverflow;
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [onClose]);

  const toggleFullscreen = () => {
    const shell = shellRef.current;
    if (!shell) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (document.fullscreenEnabled) {
      shell.requestFullscreen().catch(() => {});
    }
  };

  return createPortal(
    <div
      className="showreel-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={shellRef} className="showreel-shell">
        <div className="showreel-bar">
          <p className="showreel-bar-label">{label}</p>
          <div className="showreel-bar-actions">
            <select aria-label="Playback quality" className="showreel-btn showreel-quality"
              value={quality} onChange={(event) => changeQuality(event.target.value as Quality)}>
              {Object.keys(reel.sources).map(q => <option key={q}>{q}</option>)}
            </select>
            <button type="button" className="showreel-btn" onClick={toggleFullscreen}>
              {isFullscreen ? "Exit full screen" : "Full screen"}
            </button>
            <button
              type="button"
              className="showreel-btn showreel-close"
              onClick={onClose}
              aria-label="Close the showreel"
            >
              &times;
            </button>
          </div>
        </div>
        <div ref={stageRef} tabIndex={-1} className="showreel-stage">
          <video
            ref={videoRef}
            className="showreel-video"
            poster={poster}
            controls
            playsInline
            preload="auto"
          >
            Your browser cannot play this video.
          </video>
          {notice && <span role="status" className="showreel-note">{notice}</span>}
        </div>
      </div>
    </div>,
    document.body
  );
}
