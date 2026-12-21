import { itemsByLane, type WorkItem, type WorkLane } from "./work";

export type BriefState = {
  /** One of the four lane names, matching the Lane select in QuoteForm. */
  type: string;
  length: string;
  deliverables: string[];
  complexity: string;
  voiceover: string;
  deadline: string;
  footage: string;
};

export const BRIEF_TYPE_TO_LANE: Record<string, WorkLane> = {
  "Long-form": "long-form",
  "Short-form": "short-form",
  Ads: "ads",
  "Motion graphics": "motion-graphics",
};

export const defaultBrief: BriefState = {
  type: "Short-form",
  length: "30 to 60 seconds",
  deliverables: ["Master file"],
  complexity: "Standard: multi-scene with graphics and sound",
  voiceover: "None, music and text only",
  deadline: "2 to 4 weeks",
  footage: "Footage is ready",
};

export const briefChoices = {
  types: ["Long-form", "Short-form", "Ads", "Motion graphics"],
  lengths: [
    "Under 30 seconds",
    "30 to 60 seconds",
    "1 to 3 minutes",
    "3 to 10 minutes",
    "Over 10 minutes",
  ],
  deliverables: [
    "Master file",
    "Vertical cutdowns (9:16)",
    "Captions burned in",
    "Square cut (1:1)",
    "Cover or thumbnail frame",
    "Project files",
  ],
  complexity: [
    "Simple: one scene or one product shot",
    "Standard: multi-scene with graphics and sound",
    "Advanced: 3D, VFX or multi-layer animation",
  ],
  voiceover: [
    "None, music and text only",
    "AI voiceover",
    "Human voiceover supplied by you",
    "Need help sourcing a voice",
  ],
  deadline: ["3 days or less", "Within 1 week", "2 to 4 weeks", "1 to 2 months", "Flexible"],
  footage: [
    "Footage is ready",
    "Partly shot",
    "Nothing shot yet, just the product or brief",
  ],
};

/**
 * Fixed local rules, no AI model and no prices. The result is the editor's
 * draft direction for the brief, based only on what was picked in the builder.
 */
export function recommendDirection(state: BriefState): string {
  let direction = "";
  switch (state.type) {
    case "Long-form":
      direction =
        "A chaptered cut around one through-line: cold open, clear chapters, b-roll and graphics, captions, and a clean master for your channel.";
      break;
    case "Ads":
      direction =
        "One idea per cut, opened on the product or the problem, with hook and length variations so you can test without reshooting.";
      break;
    case "Motion graphics":
      direction =
        "A product or brand film: the product on screen in the first two seconds, then the benefit, then the call to action, with kinetic type and 3D lockups built to your brand.";
      break;
    default:
      direction =
        "Hook in the first second, captions that read on mute, one idea per cut. Best tested in pairs: two hooks over the same body.";
  }
  if (state.footage.indexOf("Nothing shot") === 0) {
    direction +=
      " With no footage yet, we build from your product renders and brand assets, or write a shot list to shoot first.";
  }
  if (state.deadline === "3 days or less") {
    direction += " For a rush cut, include your exact deadline and what’s ready to edit. We’ll confirm availability with your quote.";
  } else if (state.deadline === "Within 1 week") {
    direction += " A one week deadline is a rush slot; availability is confirmed with the quote.";
  }
  if (state.complexity.indexOf("Advanced") === 0) {
    direction += " Advanced work (3D, VFX, multi-layer animation) is scoped once we see the assets.";
  }
  if (state.voiceover === "AI voiceover") {
    direction += " AI voiceover is quoted with the voice and script confirmed first.";
  }
  if (state.voiceover === "Need help sourcing a voice") {
    direction += " We can source a voice as part of the quote.";
  }
  if (state.deliverables.indexOf("Vertical cutdowns (9:16)") !== -1 && state.type !== "Short-form") {
    direction += " Vertical cutdowns are cut to 9:16 from the same master.";
  }
  return direction;
}

/** The editable scope summary shown in the builder and carried into the quote form. */
export function buildBriefSummary(state: BriefState): string {
  const deliverables =
    state.deliverables.length > 0 ? state.deliverables.join(", ") : "To be confirmed";
  return [
    "Scope summary",
    "Type: " + state.type,
    "Target length: " + state.length,
    "Deliverables: " + deliverables,
    "Complexity: " + state.complexity,
    "Voiceover: " + state.voiceover,
    "Deadline: " + state.deadline,
    "Footage: " + state.footage,
    "Direction: " + recommendDirection(state),
  ].join("\n");
}

/** Update only unmodified generated lines. Preserve deletions, edits, order and notes. */
export function refreshSummary(text: string, previous: BriefState, next: BriefState): string {
  const before = buildBriefSummary(previous).split("\n");
  const after = buildBriefSummary(next).split("\n");
  const replacements = new Map(before.map((line, i) => [line, after[i]]));
  return text.split("\n").map(line => replacements.get(line) ?? line).join("\n");
}

/** Up to two public examples that fit the brief. Long-form stays private, so it returns none. */
export function briefExamples(state: BriefState): WorkItem[] {
  const lane = BRIEF_TYPE_TO_LANE[state.type];
  if (!lane) return [];
  return itemsByLane(lane).slice(0, 2);
}

/** One honest line about how the assistant works, shown next to its output. */
export const briefMethodNote =
  "This builder runs on fixed rules in your browser. No AI model is called, nothing you type is sent anywhere until you send the quote request, and no price is estimated: every scope is quoted by hand.";
