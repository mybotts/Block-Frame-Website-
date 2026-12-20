import test from "node:test";
import assert from "node:assert/strict";
import { workItems } from "../src/lib/work";
import { caseStudies, getCaseStudy } from "../src/lib/caseStudies";

test("every case brief points at a real motion graphics film", () => {
  assert.equal(caseStudies.length, 4);
  for (const study of caseStudies) {
    const item = workItems.find((entry) => entry.id === study.itemId);
    assert.ok(item, "no work item for " + study.itemId);
    assert.equal(item.lane, "motion-graphics");
    assert.equal(item.aspect, "16:9");
    assert.equal(getCaseStudy(study.itemId), study);
  }
});

test("every brief has a challenge, decisions, beats and deliverables", () => {
  for (const study of caseStudies) {
    assert.ok(study.summary.length > 40);
    assert.ok(study.challenge.length > 20);
    assert.ok(study.decisions.length >= 3);
    assert.ok(study.beats.length >= 4);
    assert.ok(study.delivered.length >= 2);
    for (const beat of study.beats) {
      assert.match(beat.time, /^0:\d\d$/);
    }
  }
});

test("briefs make no client labels, metrics or prices", () => {
  const text = JSON.stringify(caseStudies);
  assert.equal(/\bclient\b|\bspec\b|\d+%|\$\d|€\d|£\d/.test(text), false);
});
