import test from "node:test";
import assert from "node:assert/strict";
import { initialQuality } from "../src/lib/showreel";
import { workItems } from "../src/lib/work";
import {
  briefChoices,
  briefExamples,
  buildBriefSummary,
  defaultBrief,
  recommendDirection,
  refreshSummary,
  BRIEF_TYPE_TO_LANE,
  type BriefState,
} from "../src/lib/brief";

test("default brief produces a complete summary with no price or currency", () => {
  const summary = buildBriefSummary(defaultBrief);
  for (const label of ["Type:", "Target length:", "Deliverables:", "Complexity:", "Voiceover:", "Deadline:", "Footage:", "Direction:"]) {
    assert.ok(summary.includes(label), "missing " + label);
  }
  assert.equal(/[$£€]|\bprice\b|\bcost\b|\bUSD\b/i.test(summary), false);
});

test("every choice offered for a field is used as given", () => {
  const state: BriefState = {
    ...defaultBrief,
    type: "Motion graphics",
    length: briefChoices.lengths[2],
    deliverables: [briefChoices.deliverables[0], briefChoices.deliverables[1]],
    complexity: briefChoices.complexity[2],
    voiceover: briefChoices.voiceover[1],
    deadline: "Within 1 week",
    footage: briefChoices.footage[2],
  };
  const summary = buildBriefSummary(state);
  assert.ok(summary.includes("Type: Motion graphics"));
  assert.ok(summary.includes("Deliverables: Master file, Vertical cutdowns (9:16)"));
  assert.ok(summary.includes("Deadline: Within 1 week"));
  assert.ok(summary.includes("Nothing shot yet"));
  const direction = recommendDirection(state);
  assert.ok(direction.includes("With no footage yet"));
  assert.ok(direction.includes("rush slot"));
  assert.ok(direction.includes("Advanced work"));
  assert.ok(direction.includes("Vertical cutdowns are cut to 9:16"));
});

test("three-day requests keep the exact deadline and notes without promising delivery", () => {
  assert.equal(briefChoices.deadline[0], "3 days or less");
  assert.ok(briefChoices.deadline.includes("Within 1 week"));
  const rush = { ...defaultBrief, deadline: briefChoices.deadline[0] };
  const notes = "\nFinal files needed by noon on Friday.";
  const summary = refreshSummary(buildBriefSummary(defaultBrief) + notes, defaultBrief, rush);
  assert.ok(summary.includes("Deadline: 3 days or less"));
  assert.ok(summary.includes("confirm availability"));
  assert.ok(summary.endsWith(notes));
  assert.equal(refreshSummary(summary, rush, defaultBrief), buildBriefSummary(defaultBrief) + notes);
});

test("no deliverables still writes a clear placeholder", () => {
  const summary = buildBriefSummary({ ...defaultBrief, deliverables: [] });
  assert.ok(summary.includes("Deliverables: To be confirmed"));
});

test("each type maps to a lane and gives up to two real public examples", () => {
  for (const type of briefChoices.types) {
    assert.ok(BRIEF_TYPE_TO_LANE[type], "no lane for " + type);
    const examples = briefExamples({ ...defaultBrief, type });
    assert.ok(examples.length <= 2);
    for (const example of examples) {
      assert.ok(workItems.some((item) => item.id === example.id));
    }
  }
  // Long-form has no public samples, so the builder asks for a private link instead.
  assert.equal(briefExamples({ ...defaultBrief, type: "Long-form" }).length, 0);
  assert.equal(briefExamples({ ...defaultBrief, type: "Short-form" }).length, 2);
});

test("unknown types give no examples and no crash", () => {
  assert.deepEqual(briefExamples({ ...defaultBrief, type: "Photography" }), []);
});

test("changing choices retains custom wording and notes, and updates unedited lines", () => {
  const edited = buildBriefSummary(defaultBrief).replace(/^Deadline:.*$/m, "Deadline: Wednesday after review") + "\nKeep the opening shot.";
  const next = { ...defaultBrief, type: "Motion graphics", deadline: "Rush" };
  const summary = refreshSummary(edited, defaultBrief, next);
  assert.ok(summary.includes("Type: Motion graphics"));
  assert.ok(summary.includes("Deadline: Wednesday after review"));
  assert.ok(summary.endsWith("Keep the opening shot."));
  const checked = refreshSummary(summary, next, { ...next, deliverables: ["Project files"] });
  assert.ok(checked.includes("Deliverables: Project files"));
  assert.ok(checked.endsWith("Keep the opening shot."));
  assert.equal(refreshSummary("", defaultBrief, next), "");
});

test("reel starts small on mobile and constrained networks", () => {
  assert.equal(initialQuality(390, { downlink: 10 }), "480p");
  assert.equal(initialQuality(1440, { saveData: true }), "480p");
  assert.equal(initialQuality(1366, { effectiveType: "3g" }), "480p");
  assert.equal(initialQuality(1440, { downlink: 1.1 }), "480p");
  assert.equal(initialQuality(1440), "720p");
  assert.equal(initialQuality(1440, { downlink: 8 }), "1080p");
});
