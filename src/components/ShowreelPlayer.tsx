"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Full-screen player for the showreel. It mounts only after the visitor clicks
 * play, so the video is never fetched before it is asked for and nothing plays
 * with sound on its own. Escape, the close button or a click on the backdrop
 * closes it; focus returns to whatever opened it. "Full screen" asks the
 * browser for native fullscreen while the overlay already fills the viewport.
 */
export default function ShowreelPlayer({
  src,
  poster,
  label,
  onClose,
}: {
  src: string;
  poster: string;
  label: string;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // The click that opened the player is the user gesture, so playback with
  // sound can start right away. If a browser still refuses, the controls stay.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const started = video.play();
    if (started && started.catch) started.catch(() => {});
  }, []);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });

    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // In native fullscreen the browser leaves fullscreen first.
        if (document.fullscreenElement) return;
        onClose();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const panel = panelRef.current;
        const stops = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), video[controls], a[href], [tabindex]:not([tabindex="-1"])'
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
        <div ref={panelRef} tabIndex={-1} className="showreel-stage">
          <video
            ref={videoRef}
            className="showreel-video"
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            preload="auto"
          >
            Your browser cannot play this video.
          </video>
        </div>
      </div>
    </div>,
    document.body
  );
}
