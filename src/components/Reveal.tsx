"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

/**
 * Scroll reveal, in the style of 351studio.com.
 *
 * Two pieces:
 *  - Reveal    wraps a block and rises it 20px while fading it in.
 *  - SplitText splits a heading into words, groups them into the lines the
 *    browser actually laid out, and reveals line by line with a short stagger.
 *
 * Both are hidden by CSS only while the html element carries the "js" class,
 * so no-JS visitors and reduced-motion users always see the text.
 */

function useInView(ref: React.RefObject<HTMLElement | null>, rootMargin: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in");
      return;
    }

    let done = false;
    const revealNow = () => {
      if (done) return;
      done = true;
      el.classList.add("is-in");
      observer.disconnect();
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
      window.removeEventListener("hashchange", checkPosition);
    };

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      // Reveal any element already in view OR scrolled past above (e.g. anchor links & fast mobile scrolls).
      if (rect.top <= window.innerHeight * 0.96) {
        revealNow();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.96) {
            revealNow();
            return;
          }
        }
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(el);
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition, { passive: true });
    window.addEventListener("hashchange", checkPosition, { passive: true });
    const raf = window.requestAnimationFrame(checkPosition);

    return () => {
      done = true;
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
      window.removeEventListener("hashchange", checkPosition);
    };
  }, [ref, rootMargin]);
}

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Delay in milliseconds, for staggering siblings. */
  delay?: number;
  /** "rise" fades and lifts, "wipe" clips in from the left. */
  variant?: "rise" | "wipe";
};

export default function Reveal({
  children,
  as,
  className = "",
  delay = 0,
  variant = "rise",
}: RevealProps) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement | null>(null);
  useInView(ref, "0px 0px -12% 0px");

  const style =
    delay > 0 ? ({ "--reveal-delay": delay + "ms" } as CSSProperties) : undefined;

  return (
    <Tag
      ref={ref}
      className={"reveal" + (className ? " " + className : "")}
      data-variant={variant}
      style={style}
    >
      {children}
    </Tag>
  );
}

type SplitTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Milliseconds between lines. */
  lineStagger?: number;
  /** Milliseconds between words inside one line. */
  wordStagger?: number;
  /** Upper bound for the total delay, so long headings stay snappy. */
  maxDelay?: number;
};

export function SplitText({
  text,
  as,
  className = "",
  lineStagger = 90,
  wordStagger = 18,
  maxDelay = 520,
}: SplitTextProps) {
  const Tag = (as ?? "h2") as ElementType;
  const ref = useRef<HTMLElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [delays, setDelays] = useState<number[]>([]);
  const words = text.split(" ");

  // Work out which words sit on which rendered line, so the stagger follows
  // the real line breaks instead of the word count.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const next: number[] = [];
      let line = -1;
      let lastTop: number | null = null;
      let indexInLine = 0;

      for (let i = 0; i < wordRefs.current.length; i += 1) {
        const node = wordRefs.current[i];
        if (!node) {
          next.push(0);
          continue;
        }
        const top = node.offsetTop;
        if (lastTop === null || Math.abs(top - lastTop) > 4) {
          line += 1;
          lastTop = top;
          indexInLine = 0;
        }
        next.push(Math.min(line * lineStagger + indexInLine * wordStagger, maxDelay));
        indexInLine += 1;
      }

      setDelays((prev) =>
        prev.length === next.length && prev.every((value, i) => value === next[i])
          ? prev
          : next
      );
    };

    measure();

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    window.addEventListener("resize", measure);

    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [text, lineStagger, wordStagger, maxDelay]);

  useInView(ref, "0px 0px -12% 0px");

  return (
    <Tag
      ref={ref}
      className={"split-text" + (className ? " " + className : "")}
      aria-label={text}
    >
      {words.map((word, index) => (
        <Fragment key={index}>
          <span
            aria-hidden="true"
            className="split-word"
            ref={(node) => {
              wordRefs.current[index] = node;
            }}
            style={
              delays[index] !== undefined
                ? ({ "--split-delay": delays[index] + "ms" } as CSSProperties)
                : undefined
            }
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
