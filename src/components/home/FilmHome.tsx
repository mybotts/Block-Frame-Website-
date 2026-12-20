"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import QuoteForm from "@/components/QuoteForm";
import QuoteModal from "@/components/QuoteModal";
import Stage3D from "@/components/Stage3D";
import Showreel from "@/components/home/Showreel";
import { showreel } from "@/lib/showreel";
import ReelPoster from "@/components/home/ReelPoster";
import type { FaqItem } from "@/components/Faq";
import type { Lane, WorkItem } from "@/lib/work";

type ProcessStep = { number: string; title: string; text: string };

type FilmHomeProps = {
  stageItems: WorkItem[];
  lanes: Lane[];
  homeItems: WorkItem[];
  emptyLaneNames: string[];
  faqItems: FaqItem[];
  tickerItems: string[];
  valueProps: string[];
  whatGoesIn: string[];
  processSteps: ProcessStep[];
  otherServices: { title: string; href: string }[];
};

/** What the lanes frame shows for each lane: format, ratio, word and caption. */
const LANE_FRAME: Record<
  string,
  { fmt: string; ratio: number; glyph: string; sub: string }
> = {
  "long-form": {
    fmt: "16:9",
    ratio: 1.778,
    glyph: "Long-form",
    sub: "Chaptered cut · clean master",
  },
  "short-form": {
    fmt: "9:16",
    ratio: 0.5625,
    glyph: "Short-form",
    sub: "Hook first · captions on mute",
  },
  ads: {
    fmt: "4:5",
    ratio: 0.8,
    glyph: "Ads",
    sub: "One idea per cut · built to test",
  },
  "motion-graphics": {
    fmt: "1:1",
    ratio: 1,
    glyph: "Motion",
    sub: "Logo animation · title sequences",
  },
};

const LANE_TAB_LABELS = ["Long-form", "Short-form", "Ads", "Motion"];

/** Scene marks on the HUD timeline. */
const HUD_TICKS = [0.16, 0.38, 0.58, 0.76, 0.9];

/** Where the amber blocks sit around the hero stage before they assemble. */
const BLOCK_SPOTS = [
  { x: 1, y: -9, w: 64, h: 14 },
  { x: 20, y: -13, w: 14, h: 14 },
  { x: 54, y: -8, w: 90, h: 14, hollow: true },
  { x: 90, y: -11, w: 14, h: 44 },
  { x: 94, y: 38, w: 14, h: 14 },
  { x: 72, y: 102, w: 70, h: 14 },
  { x: 30, y: 106, w: 14, h: 14, hollow: true },
  { x: 0, y: 58, w: 14, h: 52 },
  { x: 44, y: -15, w: 14, h: 14 },
];

/** The film runs 90 seconds of timecode across the whole page. */
const TOTAL_FRAMES = 90 * 24;

const pad = (value: number) => (value < 10 ? "0" : "") + value;

export default function FilmHome({
  stageItems,
  lanes,
  homeItems,
  emptyLaneNames,
  faqItems,
  tickerItems,
  valueProps,
  whatGoesIn,
  processSteps,
  otherServices,
}: FilmHomeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLSpanElement>(null);
  const [lane, setLane] = useState("");
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- HUD: timecode, progress, scene label ----------
    const updateHud = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const frame = Math.round(progress * TOTAL_FRAMES);
      const frames = frame % 24;
      const seconds = Math.floor(frame / 24) % 60;
      const minutes = Math.floor(frame / 1440) % 60;
      const hours = Math.floor(frame / 86400);
      if (tcRef.current) {
        tcRef.current.textContent =
          pad(hours) + ":" + pad(minutes) + ":" + pad(seconds) + ":" + pad(frames);
      }
      if (fillRef.current) fillRef.current.style.width = progress * 100 + "%";
      if (headRef.current) headRef.current.style.left = progress * 100 + "%";
    };
    window.addEventListener("scroll", updateHud, { passive: true });
    window.addEventListener("resize", updateHud);
    updateHud();

    const sceneObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || !sceneRef.current) return;
          const label = entry.target.getAttribute("data-scene");
          if (label) sceneRef.current.textContent = label;
        });
      },
      { rootMargin: "-42% 0px -42% 0px" }
    );
    root.querySelectorAll("[data-scene]").forEach((section) => sceneObserver.observe(section));

    // ---------- in-page links ----------
    let lenis: Lenis | null = null;
    const navHeight = () =>
      (document.querySelector(".site-nav .nav-inner") as HTMLElement | null)
        ?.offsetHeight ?? 80;

    const scrollToEl = (el: Element | null) => {
      if (!el) return;
      if (lenis) {
        lenis.scrollTo(el as HTMLElement, { offset: -navHeight() - 16, duration: 1.2 });
      } else {
        // Without smooth scrolling, land below the fixed top bar instead of under it.
        const top = el.getBoundingClientRect().top + window.scrollY - navHeight() - 16;
        window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      }
    };

    const onAnchorClick = (event: Event) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor || !root.contains(anchor)) return;
      const target = document.querySelector(anchor.getAttribute("href") ?? "");
      if (!target) return;
      event.preventDefault();
      scrollToEl(target);
    };
    root.addEventListener("click", onAnchorClick);

    let cancelled = false;
    let dispose: (() => void) | undefined;
    const createdBlocks: HTMLElement[] = [];

    if (reduced) {
      // Static cut: every lane panel is already stacked and readable, so the
      // tabs simply jump to the matching panel.
      const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-lane-tab]"));
      const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-lane-panel]"));
      const handlers = tabs.map((tab) => {
        const handler = () => {
          const index = Number(tab.getAttribute("data-lane-tab"));
          scrollToEl(panels[index] ?? null);
        };
        tab.addEventListener("click", handler);
        return { tab, handler };
      });
      dispose = () => {
        handlers.forEach(({ tab, handler }) => tab.removeEventListener("click", handler));
      };
    } else {
      (async () => {
        try {
          const [gsapModule, triggerModule, lenisModule] = await Promise.all([
            import("gsap"),
            import("gsap/ScrollTrigger"),
            import("lenis"),
          ]);
          if (cancelled) return;

          const gsap = gsapModule.default;
          const { ScrollTrigger } = triggerModule;
          const LenisConstructor = lenisModule.default;
          gsap.registerPlugin(ScrollTrigger);
          root.classList.add("film");

          lenis = new LenisConstructor({ lerp: 0.09, wheelMultiplier: 1 });
          lenis.on("scroll", () => {
            ScrollTrigger.update();
            updateHud();
          });
          const raf = (time: number) => {
            lenis?.raf(time * 1000);
          };
          gsap.ticker.add(raf);
          gsap.ticker.lagSmoothing(0);

          const tabHandlers: Array<{ tab: HTMLButtonElement; handler: () => void }> = [];

          const context = gsap.context(() => {
            const q = gsap.utils.selector(root);

            // ---------- hero: blocks assemble, lines rise, stage settles ----------
            const stage = q("[data-stage]")[0];
            const blockScale = window.innerWidth < 640 ? 0.55 : 1;
            BLOCK_SPOTS.forEach((spot) => {
              const block = document.createElement("div");
              block.className = "film-block" + (spot.hollow ? " hollow" : "");
              block.style.left = spot.x + "%";
              block.style.top = spot.y + "%";
              block.style.width = spot.w * blockScale + "px";
              block.style.height = spot.h * blockScale + "px";
              const bar = document.createElement("i");
              block.appendChild(bar);
              stage.appendChild(block);
              createdBlocks.push(block);
            });

            const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
            intro
              .from("[data-line]", { yPercent: 115, duration: 1, stagger: 0.12 }, 0.1)
              .from(
                "[data-hero-eyebrow], [data-hero-fade]",
                { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.09 },
                0.35
              )
              .from("[data-stage]", { y: 90, autoAlpha: 0, duration: 1.05 }, 0.45);
            createdBlocks.forEach((block, index) => {
              intro.from(
                block.firstElementChild,
                {
                  x: (index % 2 ? 1 : -1) * (60 + index * 22),
                  y: ((index % 3) - 1) * 70,
                  rotation: index % 2 ? 40 : -40,
                  autoAlpha: 0,
                  duration: 0.9,
                  ease: "power3.out",
                },
                0.3 + index * 0.06
              );
            });

            // The hero is scrubbed, not pinned: the stage box has to keep its
            // full width, and pinning would crop it on a short screen.
            const heroTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: "[data-hero]",
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            });
            heroTimeline
              .to("[data-hero-copy]", { y: -60, autoAlpha: 0.3, ease: "none" }, 0)
              .to("[data-stage]", { y: 40, scale: 0.96, ease: "none" }, 0);
            createdBlocks.forEach((block, index) => {
              heroTimeline.to(
                block,
                {
                  x: (index % 2 ? 1 : -1) * (90 + index * 26),
                  y: ((index % 3) - 1) * 90,
                  rotation: index % 2 ? 26 : -26,
                  ease: "none",
                },
                0
              );
            });

            // ---------- marquee drifts with scroll ----------
            gsap.to("[data-marquee-row]", {
              xPercent: -33.333,
              ease: "none",
              scrollTrigger: {
                trigger: "[data-marquee]",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            });

            // ---------- section headings ----------
            q("[data-reveal]").forEach((element) => {
              gsap.from(element, {
                y: 54,
                autoAlpha: 0,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: element, start: "top 86%" },
              });
            });

            // ---------- lanes: pinned, the frame reshapes per lane ----------
            const panels = q("[data-lane-panel]");
            const frame = q("[data-lane-frame]")[0];
            const visual = q("[data-lane-visual]")[0];
            const fmtEl = q("[data-lane-fmt]")[0];
            const glyphEl = q("[data-lane-glyph]")[0];
            const subEl = q("[data-lane-sub]")[0];
            const barEl = q("[data-lane-bar]")[0];
            const tabs = q("[data-lane-tab]") as HTMLButtonElement[];
            const ratios = panels.map((panel) => Number(panel.getAttribute("data-ratio")));
            let activeLane = -1;

            const frameSize = (ratio: number) => {
              const maxWidth = Math.min(visual.clientWidth - 8, 580);
              const maxHeight = visual.clientHeight - 30;
              const width = Math.min(maxWidth, maxHeight * ratio);
              return { width, height: width / ratio };
            };
            const setLane = (index: number) => {
              if (index === activeLane) return;
              activeLane = index;
              const panel = panels[index];
              if (!panel) return;
              if (fmtEl) fmtEl.textContent = panel.getAttribute("data-fmt") ?? "";
              if (glyphEl) glyphEl.textContent = panel.getAttribute("data-glyph") ?? "";
              if (subEl) subEl.textContent = panel.getAttribute("data-sub") ?? "";
              tabs.forEach((tab, position) =>
                tab.setAttribute("aria-pressed", position === index ? "true" : "false")
              );
            };

            gsap.set(panels[0], { autoAlpha: 1 });
            setLane(0);
            const firstSize = frameSize(ratios[0]);
            gsap.set(frame, { width: firstSize.width, height: firstSize.height });

            const laneTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: "[data-lanes]",
                start: () => "top top+=" + navHeight(),
                end: "+=280%",
                scrub: 0.6,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const index = Math.min(
                    panels.length - 1,
                    Math.floor(self.progress * panels.length)
                  );
                  setLane(index);
                  if (barEl) {
                    barEl.style.width =
                      (self.progress * panels.length - index) * 100 + "%";
                  }
                },
              },
            });
            panels.forEach((panel, index) => {
              if (index === 0) {
                laneTimeline.to({}, { duration: 1 });
                return;
              }
              laneTimeline
                .to(panels[index - 1], { autoAlpha: 0, y: -46, duration: 0.45, ease: "power2.in" })
                .fromTo(
                  panel,
                  { autoAlpha: 0, y: 56 },
                  { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" },
                  "<0.15"
                )
                .to(
                  frame,
                  {
                    width: () => frameSize(ratios[index]).width,
                    height: () => frameSize(ratios[index]).height,
                    duration: 0.7,
                    ease: "power2.inOut",
                  },
                  "<"
                )
                .to({}, { duration: 0.85 });
            });

            tabs.forEach((tab) => {
              const handler = () => {
                const index = Number(tab.getAttribute("data-lane-tab"));
                const trigger = laneTimeline.scrollTrigger;
                if (!trigger) return;
                const y =
                  trigger.start +
                  (trigger.end - trigger.start) * ((index + 0.45) / panels.length);
                if (lenis) lenis.scrollTo(y, { duration: 1.3 });
                else window.scrollTo({ top: y, behavior: "smooth" });
              };
              tab.addEventListener("click", handler);
              tabHandlers.push({ tab, handler });
            });

            // ---------- work: pinned horizontal reel ----------
            const track = q("[data-work-track]")[0];
            const reelDistance = () =>
              Math.max(0, track.scrollWidth - window.innerWidth + 40);
            gsap.to(track, {
              x: () => -reelDistance(),
              ease: "none",
              scrollTrigger: {
                trigger: "[data-work]",
                start: () => "top top+=" + navHeight(),
                end: () => "+=" + Math.max(600, reelDistance()),
                scrub: 0.6,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
            q("[data-poster]").forEach((poster, index) => {
              gsap.from(poster, {
                y: 60,
                rotation: index % 2 ? 1.6 : -1.6,
                autoAlpha: 0.25,
                duration: 0.8,
                delay: index * 0.07,
                ease: "power2.out",
                scrollTrigger: { trigger: "[data-work]", start: "top 70%" },
              });
            });

            // ---------- process: playhead rail draws, steps light up ----------
            const steps = q("[data-step]");
            const processTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: "[data-process]",
                start: "top 62%",
                end: "bottom 55%",
                scrub: 0.5,
              },
            });
            processTimeline.fromTo(
              "[data-rail-fill]",
              { scaleY: 0 },
              { scaleY: 1, ease: "none", duration: steps.length },
              0
            );
            steps.forEach((step, index) => {
              processTimeline
                .call(() => step.classList.add("is-active"), undefined, index + 0.15)
                .call(
                  () => {
                    if ((processTimeline.scrollTrigger?.direction ?? 1) < 0) {
                      step.classList.remove("is-active");
                    }
                  },
                  undefined,
                  index + 0.14
                );
            });
            gsap.from("[data-cut-list] li", {
              x: -36,
              autoAlpha: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: "power2.out",
              scrollTrigger: { trigger: "[data-cut-list]", start: "top 82%" },
            });

            // ---------- faq and quote settle in ----------
            q("[data-faq-item]").forEach((item, index) => {
              gsap.from(item, {
                y: 34,
                autoAlpha: 0,
                duration: 0.55,
                delay: index * 0.05,
                ease: "power2.out",
                scrollTrigger: { trigger: item, start: "top 92%" },
              });
            });
            gsap.from("[data-quote-form] .vf-input, [data-quote-form] .vf-btn", {
              y: 30,
              autoAlpha: 0,
              duration: 0.55,
              stagger: 0.07,
              ease: "power2.out",
              scrollTrigger: { trigger: "[data-quote-form]", start: "top 85%" },
            });
          }, root);

          const refresh = () => {
            ScrollTrigger.refresh();
            updateHud();
          };
          window.addEventListener("load", refresh);
          document.fonts?.ready.then(refresh);
          refresh();

          dispose = () => {
            window.removeEventListener("load", refresh);
            tabHandlers.forEach(({ tab, handler }) =>
              tab.removeEventListener("click", handler)
            );
            context.revert();
            createdBlocks.forEach((block) => block.remove());
            createdBlocks.length = 0;
            gsap.ticker.remove(raf);
            lenis?.destroy();
            lenis = null;
          };
        } catch {
          // No animation library: leave the page as the static cut.
          root.classList.remove("film");
        }
      })();
    }

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", updateHud);
      window.removeEventListener("resize", updateHud);
      root.removeEventListener("click", onAnchorClick);
      sceneObserver.disconnect();
      dispose?.();
      createdBlocks.forEach((block) => block.remove());
      root.classList.remove("film");
    };
  }, []);

  const firstFrame = LANE_FRAME[lanes[0]?.id] ?? LANE_FRAME["long-form"];
  const marqueeItems = [...tickerItems, ...tickerItems, ...tickerItems];

  return (
    <div ref={rootRef} className="film-home">
      <div className="film-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="film-hud" aria-hidden="true">
        <span className="film-tc">
          <b>TC</b> <span ref={tcRef}>00:00:00:00</span>
        </span>
        <div className="film-track">
          <div className="film-track-fill" ref={fillRef} />
          <div className="film-track-head" ref={headRef} />
          {HUD_TICKS.map((tick) => (
            <i key={tick} style={{ left: tick * 100 + "%" }} />
          ))}
        </div>
        <span className="film-scene" ref={sceneRef}>
          Scene 01 · Hero
        </span>
      </div>

      <main id="main-content">
        {/* ================= SCENE 01 · HERO ================= */}
        <section className="film-hero" id="hero" data-scene="Scene 01 · Hero" data-hero>
          <div className="film-wrap">
            <div className="film-hero-copy" data-hero-copy>
              <p className="film-eyebrow" data-hero-eyebrow>
                Video editing agency
              </p>
              <h1 className="film-h1">
                <span className="film-line-mask">
                  <span className="film-line-inner" data-line>
                    Video that does
                  </span>
                </span>
                <span className="film-line-mask">
                  <span className="film-line-inner" data-line>
                    the <span className="film-amber">selling.</span>
                  </span>
                </span>
              </h1>
              <p className="film-lede" data-hero-fade>
                One offer, four lanes. Send the footage or the brief and we return work built
                to hold attention and move the viewer to the next step.
              </p>
              <div className="film-hero-cta" data-hero-fade>
                <QuoteModal className="film-btn amber" />
                <button
                  type="button"
                  className="film-btn film-btn-play"
                  onClick={() => setReelOpen(true)}
                  aria-label="Play the showreel"
                >
                  <span className="film-play-icon" aria-hidden="true" />
                  Play showreel
                </button>
                <Link href="/work" className="film-btn">
                  See the work
                </Link>
              </div>
              <p className="film-scroll-cue" data-hero-fade>
                <span className="film-reel" aria-hidden="true" />
                Scroll to play
              </p>
            </div>

            <div className="film-stage" data-stage>
              <Showreel reel={showreel} open={reelOpen} onOpenChange={setReelOpen} />
            </div>
          </div>
        </section>

        <div className="film-proof">
          <div className="film-wrap">
            {valueProps.map((item) => (
              <span key={item}>
                <b aria-hidden="true">&#10003;</b>
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="film-marquee" aria-hidden="true" data-marquee>
          <div className="film-marquee-row" data-marquee-row>
            {marqueeItems.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        </div>

        {/* ================= SCENE 02 · LANES ================= */}
        <section className="film-lanes" id="lanes" data-scene="Scene 02 · Four lanes" data-lanes>
          <div className="film-wrap">
            <span className="film-scene-tag">Scene 02</span>
            <p className="film-eyebrow">The offer</p>
            <h2 className="film-h2" data-reveal>
              Four lanes, one editor.
            </h2>

            <div className="film-lane-stage">
              <div>
                <div className="film-lane-copy" data-lane-copy>
                  {lanes.map((item, index) => {
                    const frame = LANE_FRAME[item.id] ?? LANE_FRAME["long-form"];
                    return (
                      <article
                        key={item.id}
                        className="film-lane-panel"
                        data-lane-panel
                        data-fmt={frame.fmt}
                        data-ratio={frame.ratio}
                        data-glyph={frame.glyph}
                        data-sub={frame.sub}
                      >
                        <span className="film-num">
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {String(lanes.length).padStart(2, "0")}
                        </span>
                        <h3>{item.name}</h3>
                        <p>{item.for}</p>
                        <p>{item.get}</p>
                        <a
                          href="#quote"
                          className="film-btn small"
                          onClick={() => setLane(item.name)}
                        >
                          Quote this lane
                        </a>
                      </article>
                    );
                  })}
                </div>

                <div className="film-lane-tabs" role="group" aria-label="Jump to a lane">
                  {lanes.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      data-lane-tab={index}
                      aria-pressed={index === 0 ? "true" : "false"}
                    >
                      {String(index + 1).padStart(2, "0")}{" "}
                      {LANE_TAB_LABELS[index] ?? item.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="film-lane-visual" aria-hidden="true" data-lane-visual>
                <div className="film-lane-frame" data-lane-frame>
                  <span className="film-fmt" data-lane-fmt>
                    {firstFrame.fmt}
                  </span>
                  <span className="film-rec">REC</span>
                  <div className="film-inner">
                    <div>
                      <div className="film-glyph" data-lane-glyph>
                        {firstFrame.glyph}
                      </div>
                      <div className="film-sub" data-lane-sub>
                        {firstFrame.sub}
                      </div>
                    </div>
                  </div>
                  <div className="film-bars">
                    <i data-lane-bar />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SCENE 03 · WORK ================= */}
        <section className="film-work" id="work" data-scene="Scene 03 · Selected work" data-work>
          <div className="film-wrap film-work-head">
            <div>
              <span className="film-scene-tag">Scene 03</span>
              <p className="film-eyebrow">Proof</p>
              <h2 className="film-h2" data-reveal>
                Selected work
              </h2>
              <p className="film-lede">
                Keep scrolling and the reel runs.
              </p>
            </div>
            <Link href="/work" className="film-btn">
              See all work
            </Link>
          </div>

          <div className="film-work-viewport">
            <div className="film-work-track" data-work-track>
              {homeItems.map((item) => (
                <ReelPoster key={item.id} item={item} items={homeItems} />
              ))}
            </div>
          </div>
        </section>

        {emptyLaneNames.length > 0 ? (
          <div className="film-work-note-wrap">
            <div className="film-work-note">
              <span>
                <b>{emptyLaneNames.join(" and ")} samples stay private.</b> We share private
                links on request, so nothing public stands in for the work.
              </span>
              <a href="#quote">Ask for the private link &rarr;</a>
            </div>
          </div>
        ) : null}

        {/* ================= SCENE 04 · GALLERY (3D) ================= */}
        <section className="film-gallery" id="gallery" data-scene="Scene 04 · In 3D">
          <div className="film-wrap">
            <span className="film-scene-tag">Scene 04</span>
            <p className="film-eyebrow">In 3D</p>
            <h2 className="film-h2" data-reveal>
              Turn the work in your hand.
            </h2>
            <p className="film-lede">
              Drag a frame to turn the gallery, and click one to play that cut with sound.
            </p>
            <div className="film-gallery-stage">
              <Stage3D items={stageItems} />
            </div>
          </div>
        </section>

        {/* ================= SCENE 05 · PROCESS ================= */}
        <section className="film-process" id="process" data-scene="Scene 05 · Process" data-process>
          <div className="film-wrap">
            <span className="film-scene-tag">Scene 05</span>
            <p className="film-eyebrow">How it works</p>
            <h2 className="film-h2" data-reveal>
              Brief, cut, notes, delivery.
            </h2>
            <p className="film-lede">
              You send footage. We handle the cut. We take on a small number of projects at a
              time, so the editor you brief is the editor cutting your video.
            </p>

            <div className="film-process-grid">
              <div>
                <p className="film-col-label">What goes into a cut</p>
                <ul className="film-cut-list" data-cut-list>
                  {whatGoesIn.map((item) => (
                    <li key={item}>
                      <b aria-hidden="true">&#10003;</b>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="film-col-label">The four steps</p>
                <div className="film-steps">
                  <div className="film-rail" aria-hidden="true">
                    <i data-rail-fill />
                  </div>
                  {processSteps.map((step) => (
                    <article key={step.number} className="film-step" data-step>
                      <span className="film-num">{step.number}</span>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SCENE 05 · FAQ ================= */}
        <section className="film-faq" id="faq" data-scene="Scene 06 · FAQ">
          <div className="film-wrap film-faq-grid">
            <div>
              <span className="film-scene-tag">Scene 06</span>
              <p className="film-eyebrow">FAQ</p>
              <h2 className="film-h2" data-reveal>
                Questions buyers ask.
              </h2>
              <p className="film-lede">
                If yours is not here, put it in the brief and we will answer it with the quote.
              </p>
            </div>
            <div>
              {faqItems.map((item) => (
                <details key={item.q} data-faq-item>
                  <summary>
                    {item.q}
                    <span className="film-plus" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SCENE 06 · QUOTE ================= */}
        <section className="film-quote" id="quote" data-scene="Scene 07 · Quote">
          <div className="film-wrap film-quote-grid">
            <div>
              <span className="film-scene-tag">Scene 07 · Final frame</span>
              <p className="film-eyebrow">Quote</p>
              <h2 className="film-h2" data-reveal>
                Tell us what needs cutting.
              </h2>
              <p className="film-lede">
                Send the goal, the footage, and the deadline. We reply with scope, price, and
                turnaround.
              </p>
              <a
                className="film-call-link"
                href="https://calendly.com/blockframemedia/30min"
                target="_blank"
                rel="noopener noreferrer"
              >
                Prefer a call? Book 30 minutes &rarr;
              </a>
            </div>
            <div data-quote-form>
              <QuoteForm lane={lane} onLaneChange={setLane} />
            </div>
          </div>
        </section>

        {/* ================= ALSO FROM THE STUDIO ================= */}
        <div className="film-also">
          <div className="film-wrap">
            <span>Also from BlockFrame Labs</span>
            <nav aria-label="More from BlockFrame Labs">
              {otherServices.map((service) => (
                <Link key={service.href} href={service.href}>
                  {service.title}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </main>
    </div>
  );
}
