import test from "node:test";
import assert from "node:assert/strict";
import { workItems } from "../src/lib/work";
import {
  buildLeadPayload,
  buildQuoteMessage,
  isValidReferenceId,
  referenceFromId,
  referenceFromItem,
  validateQuote,
} from "../src/lib/quote";

test("referenceFromId builds a reference from a validated item id", () => {
  assert.deepEqual(referenceFromId("motion-kiln"), {
    id: "motion-kiln",
    title: "Kiln, product film",
    url: "https://www.blockframe.cloud/work#motion-graphics",
  });
});

test("referenceFromId rejects unknown, empty and injected ids", () => {
  assert.equal(referenceFromId("made-up-id"), null);
  assert.equal(referenceFromId(""), null);
  assert.equal(referenceFromId(null), null);
  assert.equal(referenceFromId("<script>alert(1)</script>"), null);
  assert.equal(isValidReferenceId("made-up-id"), false);
});

test("every work item produces a valid reference", () => {
  for (const item of workItems) {
    const ref = referenceFromItem(item);
    assert.ok(isValidReferenceId(ref.id));
    assert.equal(ref.title, item.title);
    assert.equal(ref.url, "https://www.blockframe.cloud/work#" + item.lane);
  }
});

test("the message carries lane, reference and visitor text in order", () => {
  const ref = referenceFromId("motion-kiln");
  const message = buildQuoteMessage({
    message: "Need a launch film by Friday.",
    lane: "Motion graphics",
    reference: ref,
  });
  assert.match(message, /^Lane: Motion graphics\n\n/);
  assert.ok(
    message.includes(
      "Reference: Kiln, product film (https://www.blockframe.cloud/work#motion-graphics)\n"
    )
  );
  assert.ok(message.includes("Reference ID: motion-kiln\n\n"));
  assert.ok(message.endsWith("Need a launch film by Friday."));
});

test("a reference with an unknown id is dropped from the message", () => {
  const message = buildQuoteMessage({
    message: "Hello",
    reference: { id: "bogus", title: "Bogus", url: "https://example.invalid" },
  });
  assert.equal(message, "Hello");
});

test("an edited reference title and link survive into the payload", () => {
  const ref = referenceFromId("motion-loonen");
  assert.ok(ref);
  const payload = buildLeadPayload({
    name: "  Ada Lovelace ",
    email: " ada@example.com ",
    workspace: " Analytical Engines ",
    message: " A 20 second brand film. ",
    lane: "Motion graphics",
    reference: { ...ref, title: "Loonen brand film, reference cut", url: "https://www.blockframe.cloud/work#motion-graphics" },
  });
  assert.equal(payload.name, "Ada Lovelace");
  assert.equal(payload.email, "ada@example.com");
  assert.equal(payload.workspace, "Analytical Engines");
  assert.ok(payload.message.includes("Reference: Loonen brand film, reference cut (https://www.blockframe.cloud/work#motion-graphics)"));
  assert.ok(payload.message.includes("Reference ID: motion-loonen"));
  assert.ok(payload.message.endsWith("A 20 second brand film."));
  assert.equal(payload._hp, "");
});

test("a reference with an emptied title fails validation until edited or cleared", () => {
  const ref = referenceFromId("motion-kiln");
  assert.ok(ref);
  assert.equal(
    validateQuote({ name: "Ada", email: "ada@example.com", message: "Hello", reference: { ...ref, title: "   " } }),
    "Add a title for the reference, or clear it."
  );
  assert.equal(validateQuote({ name: "Ada", email: "ada@example.com", message: "Hello", reference: ref }), "");
  assert.equal(validateQuote({ name: "Ada", email: "ada@example.com", message: "Hello", reference: null }), "");
});

test("a cleared reference leaves no reference lines behind", () => {
  const payload = buildLeadPayload({
    name: "Ada",
    email: "ada@example.com",
    workspace: "",
    message: "Short-form cut for the launch.",
    lane: "Short-form",
    reference: null,
  });
  assert.equal(payload.message, "Lane: Short-form\n\nShort-form cut for the launch.");
});
