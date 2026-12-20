"use client";

import Image from "next/image";
import { useState } from "react";
import QuoteModal from "@/components/QuoteModal";
import WorkLightbox from "@/components/WorkLightbox";
import type { CaseStudy } from "@/lib/caseStudies";
import type { WorkItem } from "@/lib/work";

/** One case brief: the film with a play button, then challenge, decisions and how the cut unfolds. */
export default function CaseBrief({ study, item }: { study: CaseStudy; item: WorkItem }) {
  const [open, setOpen] = useState(false);
  const aspectClass = item.aspect === "16:9" ? "aspect-video" : "aspect-[9/16]";

  return (
    <article
      id={item.id}
      className="mt-20 grid scroll-mt-28 gap-10 border-t border-border pt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14"
    >
      <div className="grid content-start gap-5">
        <div
          className={
            "relative w-full overflow-hidden rounded-xl border border-border bg-black " + aspectClass
          }
        >
          {item.poster ? (
            <Image
              src={item.poster}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={"Play " + item.title}
            className="absolute inset-0 grid place-items-center"
          >
            <span className="inline-flex items-center gap-3 rounded-full border border-[#f0a44a]/75 bg-[#06070a]/70 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-[#f0a44a] hover:text-[#1a1206]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5z" />
              </svg>
              Play {item.duration}
            </span>
          </button>
        </div>

        <dl className="grid gap-2 text-sm text-text-secondary">
          <div className="flex gap-3">
            <dt className="vf-kicker w-24 flex-none pt-0.5">Delivered</dt>
            <dd className="flex flex-col gap-1">
              {study.delivered.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="vf-kicker w-24 flex-none pt-0.5">Lane</dt>
            <dd>Motion graphics</dd>
          </div>
        </dl>
      </div>

      <div>
        <p className="vf-kicker">{study.kicker}</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
          {item.title}
        </h2>
        <p className="mt-4 text-lg leading-8 text-text-secondary">{study.summary}</p>

        <h3 className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-text-primary">
          The challenge
        </h3>
        <p className="mt-2 text-base leading-7 text-text-secondary">{study.challenge}</p>

        <h3 className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-text-primary">
          Decisions
        </h3>
        <ul className="mt-3 grid gap-3">
          {study.decisions.map((line) => (
            <li key={line} className="flex gap-3 text-base leading-7 text-text-secondary">
              <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
              {line}
            </li>
          ))}
        </ul>

        <h3 className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-text-primary">
          How it unfolds
        </h3>
        <ol className="mt-3 grid gap-2">
          {study.beats.map((beat) => (
            <li key={beat.time} className="grid grid-cols-[3.4rem_1fr] gap-3 text-sm leading-6">
              <span className="font-mono text-text-muted">{beat.time}</span>
              <span className="text-text-secondary">{beat.text}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <QuoteModal label="Get a quote for a similar film" className="vf-btn" lane="Motion graphics" />
        </div>
      </div>

      {open ? <WorkLightbox items={[item]} startIndex={0} onClose={() => setOpen(false)} /> : null}
    </article>
  );
}
