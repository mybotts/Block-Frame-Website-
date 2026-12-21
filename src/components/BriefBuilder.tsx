"use client";

import Link from "next/link";
import { useState } from "react";
import QuoteModal from "@/components/QuoteModal";
import WorkLightbox from "@/components/WorkLightbox";
import {
  briefChoices,
  briefExamples,
  briefMethodNote,
  buildBriefSummary,
  defaultBrief,
  recommendDirection,
  refreshSummary,
  type BriefState,
} from "@/lib/brief";
import type { WorkItem } from "@/lib/work";

/**
 * The brief builder: a short set of choices on the left turns into an editable
 * scope summary on the right, with a direction from fixed local rules and up
 * to two real examples. The summary is what the quote form opens with.
 * Nothing is sent anywhere until the visitor sends the quote request.
 */
export default function BriefBuilder() {
  const [brief, setBrief] = useState<BriefState>(defaultBrief);
  const [summaryEdited, setSummaryEdited] = useState<string | null>(null);
  const [player, setPlayer] = useState<{ items: WorkItem[]; index: number } | null>(null);

  const summary = summaryEdited ?? buildBriefSummary(brief);
  const direction = recommendDirection(brief);
  const examples = briefExamples(brief);

  const update = (patch: Partial<BriefState>) => {
    const next = { ...brief, ...patch };
    if (summaryEdited !== null) setSummaryEdited(refreshSummary(summaryEdited, brief, next));
    setBrief(next);
  };

  const toggleDeliverable = (value: string, checked: boolean) => {
    update({
      deliverables: checked
        ? [...brief.deliverables, value]
        : brief.deliverables.filter((entry) => entry !== value),
    });
  };

  const selectClass = "vf-input";

  return (
    <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
      <form className="grid content-start gap-7" onSubmit={(event) => event.preventDefault()} aria-label="Brief builder">
        <fieldset className="grid gap-5">
          <legend className="mb-2 text-sm font-semibold text-text-primary">The video</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Type of video
              <select
                className={selectClass}
                value={brief.type}
                onChange={(event) => update({ type: event.target.value })}
              >
                {briefChoices.types.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Target length
              <select
                className={selectClass}
                value={brief.length}
                onChange={(event) => update({ length: event.target.value })}
              >
                {briefChoices.lengths.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="grid gap-3">
            <legend className="mb-2 text-sm font-medium text-text-secondary">Deliverables</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {briefChoices.deliverables.map((value) => (
                <label key={value} className="flex items-center gap-2.5 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--color-primary)]"
                    checked={brief.deliverables.includes(value)}
                    onChange={(event) => toggleDeliverable(value, event.target.checked)}
                  />
                  {value}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Complexity
              <select
                className={selectClass}
                value={brief.complexity}
                onChange={(event) => update({ complexity: event.target.value })}
              >
                {briefChoices.complexity.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Voiceover
              <select
                className={selectClass}
                value={brief.voiceover}
                onChange={(event) => update({ voiceover: event.target.value })}
              >
                {briefChoices.voiceover.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Deadline
              <select
                className={selectClass}
                value={brief.deadline}
                onChange={(event) => update({ deadline: event.target.value })}
              >
                {briefChoices.deadline.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-text-secondary">
              Footage
              <select
                className={selectClass}
                value={brief.footage}
                onChange={(event) => update({ footage: event.target.value })}
              >
                {briefChoices.footage.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
      </form>

      <div className="grid content-start gap-6">
        <div className="vf-card p-6 sm:p-7">
          <h2 className="text-xl font-bold tracking-tight text-text-primary">Your scope summary</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Edit any line. When you change a choice, we update the lines you haven’t edited and keep your own wording. Check the summary before sending.
          </p>
          <textarea
            aria-label="Scope summary, editable"
            className="vf-input mt-4 min-h-[250px] resize-y font-mono text-[13px] leading-6"
            rows={12}
            value={summary}
            onChange={(event) => setSummaryEdited(event.target.value)}
          />
          <div className="mt-5 flex flex-wrap gap-3">
            <QuoteModal
              label="Request a quote with this scope"
              className="vf-btn"
              lane={brief.type}
              defaultMessage={summary}
            />
            {summaryEdited !== null ? (
              <button
                type="button"
                className="vf-btn-ghost"
                onClick={() => {
                  if (window.confirm("Replace your edits with a fresh summary of your choices?")) {
                    setSummaryEdited(null);
                  }
                }}
              >
                Reset summary to my choices
              </button>
            ) : null}
          </div>
          <p className="mt-3 text-xs leading-5 text-text-muted">
            No price is shown here on purpose. Every scope is quoted by hand after a quick look at
            the assets.
          </p>
        </div>

        <div className="vf-card p-6 sm:p-7">
          <h2 className="text-xl font-bold tracking-tight text-text-primary">
            Direction this suggests
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">{direction}</p>
          <p className="mt-4 text-xs leading-5 text-text-muted">{briefMethodNote}</p>
        </div>

        <div className="vf-card p-6 sm:p-7">
          <h2 className="text-xl font-bold tracking-tight text-text-primary">
            Examples that fit this brief
          </h2>
          {examples.length > 0 ? (
            <>
              <div className="mt-4 flex flex-wrap gap-3">
                {examples.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className="vf-chip"
                    onClick={() => setPlayer({ items: examples, index })}
                    aria-label={"Play " + item.title}
                  >
                    <span aria-hidden="true">&#9654;</span> {item.title} &middot; {item.duration}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-text-muted">
                Two samples from this lane.{" "}
                <Link href="/work" className="text-primary-light">
                  See all work
                </Link>
                .
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              Long-form samples stay private. We share private links on request:{" "}
              <Link href="/contact" className="text-primary-light">
                tell us about the project
              </Link>{" "}
              and we will send ones that fit.
            </p>
          )}
        </div>
      </div>

      {player ? (
        <WorkLightbox
          items={player.items}
          startIndex={player.index}
          onClose={() => setPlayer(null)}
        />
      ) : null}
    </div>
  );
}
