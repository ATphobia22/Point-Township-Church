import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const Core = require("../assets/quizzing-core.js");
const Data = require("../assets/quizzing-questions.js");

// Content contract
assert.equal(Data.CHAPTERS.length, 21, "John study center must cover all 21 chapters");
assert.ok(Data.QUESTIONS.length >= 42, "at least two original questions per chapter");
assert.equal(new Set(Data.QUESTIONS.map(q => q.id)).size, Data.QUESTIONS.length, "question IDs unique");
assert.equal(new Set(Data.QUESTIONS.map(q => q.prompt)).size, Data.QUESTIONS.length, "no duplicate prompts");
for (const q of Data.QUESTIONS) {
  assert.ok(q.chapter >= 1 && q.chapter <= 21, q.id);
  assert.match(q.reference, /^John \d+/, q.id);
  assert.ok(q.explanation && q.canonicalAnswer && q.contentRevision, q.id);
  assert.ok(q.topics.length && q.difficulty && q.editorialStatus, q.id);
  if (q.type === "multiple-choice") assert.ok(q.choices.some(c => c.id === q.correctChoiceId), q.id);
}
for (let ch = 1; ch <= 21; ch += 1)
  assert.ok(Data.QUESTIONS.filter(q => q.chapter === ch).length >= 2, `chapter ${ch} coverage`);

// Editorial review status must remain explicit; no self-approval or fabricated sign-off.
for (const q of Data.QUESTIONS) {
  assert.match(q.editorialStatus, /awaiting second-reviewer/i, q.id);
  assert.equal(q.reviewer, "unassigned", q.id);
  assert.equal(q.contentRevision, "2026-12-19.1", q.id);
}

// Deterministic selection
const a = Core.selectQuestions(Data.QUESTIONS, { count: 10, seed: "fixture" }).map(q => q.id);
const b = Core.selectQuestions(Data.QUESTIONS, { count: 10, seed: "fixture" }).map(q => q.id);
assert.deepEqual(a, b, "seeded selection is reproducible");
assert.equal(a.length, 10);
assert.ok(Core.selectQuestions(Data.QUESTIONS, { chapters: [3], count: 10, seed: 1 }).every(q => q.chapter === 3));
assert.ok(Core.selectQuestions(Data.QUESTIONS, { topic: "love", count: 10, seed: 1 }).every(q => q.topics.includes("love")));

// Evaluation incl. normalization and ambiguous-answer rejection
const mc = Data.QUESTIONS.find(q => q.type === "multiple-choice");
assert.equal(Core.evaluate(mc, mc.correctChoiceId), true);
assert.equal(Core.evaluate(mc, "nope"), false);
const tf = Data.QUESTIONS.find(q => q.type === "true-false");
assert.equal(Core.evaluate(tf, tf.correctBoolean), true);
assert.equal(Core.evaluate(tf, !tf.correctBoolean), false);
const sa = Data.QUESTIONS.find(q => q.type === "short-answer");
assert.equal(Core.evaluate(sa, "  " + sa.acceptedAnswers[0].toUpperCase() + " "), true);
assert.equal(Core.evaluate(sa, sa.acceptedAnswers[0] + " extra words"), false, "no substring acceptance");
assert.equal(Core.evaluate(sa, ""), false);

// State machine, double-submit, immutability, scoring
const qs = Core.selectQuestions(Data.QUESTIONS, { count: 3, seed: "score" });
const s = Core.createSession(qs, { mode: "quick" });
assert.equal(s.state, "ready");
assert.equal(Core.submitAnswer(s, qs[0], qs[0].correctChoiceId).accepted, false, "no submit before start");
Core.startSession(s, 1000);
const right = qs[0].type === "multiple-choice" ? qs[0].correctChoiceId
  : qs[0].type === "true-false" ? qs[0].correctBoolean : qs[0].acceptedAnswers[0];
assert.deepEqual(Core.submitAnswer(s, qs[0], right), { accepted: true, correct: true });
assert.equal(Core.submitAnswer(s, qs[0], right).accepted, false, "double submission rejected");
Core.advance(s);
Core.submitAnswer(s, qs[1], "__wrong__");
Core.advance(s);
Core.expire(s); // timeout: unanswered stays unanswered, nothing auto-submitted
assert.equal(s.state, "completed");
const score = Core.scoreSession(s);
assert.deepEqual([score.total, score.attempted, score.correct, score.incorrect, score.unanswered], [3, 2, 1, 1, 1]);
assert.equal(score.accuracyPercent, 50);
assert.match(score.label, /not an official competition score/);

// CSV anonymized + escaping
const csv = Core.sessionCsv(s, Object.fromEntries(Data.QUESTIONS.map(q => [q.id, q])), 65000);
assert.ok(csv.includes("accuracy_percent") && csv.includes(qs[0].id));
assert.equal(Core.csvEscape('a,"b"'), '"a,""b"""');
assert.ok(!/name|email/i.test(csv.split("\n")[0]), "no identifiers in export header");

// Storage validation / corruption recovery
assert.deepEqual(Core.validateProgress(null), Core.emptyProgress());
assert.deepEqual(Core.validateProgress({ version: 99 }), Core.emptyProgress());
const clean = Core.validateProgress({ version: 1, chaptersDone: [1, 1, 22, "x", 21], missedIds: ["a", 5], sessionsCompleted: -2 });
assert.deepEqual(clean.chaptersDone, [1, 21]);
assert.deepEqual(clean.missedIds, ["a"]);
assert.equal(clean.sessionsCompleted, 0);

console.log(`Quizzing tests passed: ${Data.QUESTIONS.length} original John questions, 21 chapters, deterministic selection, evaluation, state machine, practice scoring, CSV, storage validation.`);
