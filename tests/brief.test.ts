import test from "node:test";
import assert from "node:assert/strict";
import { workItems } from "../src/lib/work";
import {
  briefChoices,
  briefExamples,
  buildBriefSummary,
  defaultBrief,
  recommendDirection,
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
    deadline: briefChoices.deadline[0],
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
