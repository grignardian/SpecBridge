import test from "node:test";
import assert from "node:assert/strict";
import { detectVagueTerms } from "../src/lib/vagueTerms.ts";

test("returns no detections for empty input", () => {
  assert.deepEqual(detectVagueTerms(""), []);
});

test("returns no detections when the request has no vague terms", () => {
  assert.deepEqual(
    detectVagueTerms(
      "Build a reporting page with a CSV export button and a 30 September deadline."
    ),
    []
  );
});

test("detects one vague term with its dictionary details", () => {
  const [detection] = detectVagueTerms("Build a modern website.");

  assert.equal(detection.term, "modern");
  assert.equal(detection.category, "design_and_appearance");
  assert.equal(detection.count, 1);
  assert.equal(detection.status, "needs_clarification");
  assert.equal(detection.positions[0].matchedText, "modern");
  assert.equal(detection.positions[0].start, 8);
  assert.equal(detection.positions[0].end, 14);
});

test("detects multiple different vague terms", () => {
  const detections = detectVagueTerms(
    "Build a modern, fast and affordable website."
  );

  assert.deepEqual(
    detections.map((detection) => detection.term),
    ["modern", "fast", "affordable"]
  );
  assert.deepEqual(
    detections.map((detection) => detection.count),
    [1, 1, 1]
  );
});

test("groups repeated occurrences and preserves each position", () => {
  const [detection] = detectVagueTerms("A modern, modern dashboard.");

  assert.equal(detection.term, "modern");
  assert.equal(detection.count, 2);
  assert.deepEqual(
    detection.positions.map(({ matchedText }) => matchedText),
    ["modern", "modern"]
  );
  assert.deepEqual(
    detection.positions.map(({ start, end }) => ({ start, end })),
    [
      { start: 2, end: 8 },
      { start: 10, end: 16 },
    ]
  );
});

test("matches hyphenated and space-separated phrase variations", () => {
  const [detection] = detectVagueTerms(
    "Use a user-friendly, user friendly, and user   friendly dashboard."
  );

  assert.equal(detection.term, "user-friendly");
  assert.equal(detection.count, 3);
  assert.deepEqual(
    detection.positions.map(({ matchedText }) => matchedText),
    ["user-friendly", "user friendly", "user   friendly"]
  );
});

test("keeps secure vague without a directly related security control", () => {
  const [detection] = detectVagueTerms("Make the website secure.");

  assert.equal(detection.status, "needs_clarification");
  assert.equal(detection.positions[0].status, "needs_clarification");
});

test("recognises directly related encryption context without hiding secure", () => {
  const [detection] = detectVagueTerms(
    "Make the website secure using encryption."
  );

  assert.equal(detection.term, "secure");
  assert.equal(detection.status, "context_provided");
  assert.equal(detection.positions[0].status, "context_provided");
});

test("preserves mixed statuses for repeated secure occurrences", () => {
  const [detection] = detectVagueTerms(
    "Keep the portal secure using encryption. Keep the backup secure for administrators."
  );

  assert.equal(detection.count, 2);
  assert.deepEqual(
    detection.positions.map((position) => position.status),
    ["context_provided", "needs_clarification"]
  );
  // The grouped status remains conservative when occurrences differ.
  assert.equal(detection.status, "needs_clarification");
});
