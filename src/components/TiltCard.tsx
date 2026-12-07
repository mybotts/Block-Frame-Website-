"use client";

import { useRef, useState } from "react";

/**
 * Wraps content in a 3D tilt that follows the pointer.
 * Rotation only, so it stays cheap and works on touch devices as a no-op.
 */
export default function TiltCard({
  children,
  className = "",
  max = 6,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [style, setStyle] = useState<React.CSSProperties>({});

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setActive(true);
    setStyle({
      transform:
        "perspective(900px) rotateX(" +
        (-py * max * 2).toFixed(2) +
        "deg) rotateY(" +
        (px * max * 2).toFixed(2) +
        "deg)",
    });
  };

  const handleLeave = () => {
    setActive(false);
    setStyle({});
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={style}
      className={"tilt-card" + (active ? " is-active" : "") + " " + className}
    >
      {children}
    </div>
  );
}
