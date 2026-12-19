"use strict";
/* Pure, deterministic practice-quiz logic. No network, no identity, no tracking.
   Practice scoring only: correct/attempted + accuracy. This is NOT an official
   competition score; district rules/scoring await written confirmation. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.QuizCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  function hashSeed(value) {
    let h = 2166136261 >>> 0;
    const s = String(value == null ? "point-township-john" : value);
    for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let state = hashSeed(seed) || 1;
    return function next() {
      state ^= state << 13; state >>>= 0;
      state ^= state >> 17;
      state ^= state << 5; state >>>= 0;
      return state / 4294967296;
    };
  }
  function seededShuffle(items, seed) {
    const out = items.slice();
    const next = rng(seed);
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  function normalizeAnswer(value) {
    return String(value == null ? "" : value)
      .normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
  }
  function evaluate(question, answer) {
    if (!question || answer == null || answer === "") return false;
    if (question.type === "multiple-choice") return String(answer) === String(question.correctChoiceId);
    if (question.type === "true-false") return answer === question.correctBoolean;
    if (question.type === "short-answer") {
      const given = normalizeAnswer(answer);
      if (!given) return false;
      return (question.acceptedAnswers || []).some((a) => normalizeAnswer(a) === given);
    }
    return false;
  }
  function filterQuestions(questions, options) {
    const opts = options || {};
    return questions.filter((q) => {
      if (opts.chapters && opts.chapters.length && !opts.chapters.includes(q.chapter)) return false;
      if (opts.topic && !(q.topics || []).includes(opts.topic)) return false;
      if (opts.ids && opts.ids.length && !opts.ids.includes(q.id)) return false;
      return true;
    });
  }
  function selectQuestions(questions, options) {
    const opts = options || {};
    const pool = filterQuestions(questions, opts);
    const ordered = opts.shuffle === false ? pool.slice() : seededShuffle(pool, opts.seed);
    const count = Number.isFinite(opts.count) && opts.count > 0 ? Math.floor(opts.count) : ordered.length;
    return ordered.slice(0, Math.min(count, ordered.length));
  }
  function createSession(questions, options) {
    const opts = options || {};
    return {
      state: "ready", mode: opts.mode || "quick",
      questionIds: questions.map((q) => q.id),
      answers: {}, currentIndex: 0,
      startedAt: null, elapsedMs: 0,
      timeLimitMs: Number.isFinite(opts.timeLimitMs) && opts.timeLimitMs > 0 ? opts.timeLimitMs : null,
      paused: false
    };
  }
  function startSession(session, now) {
    if (session.state !== "ready") return session;
    session.state = "in_progress"; session.startedAt = now; return session;
  }
  function submitAnswer(session, question, answer) {
    if (session.state !== "in_progress" || session.paused) return { accepted: false, reason: "not-in-progress" };
    if (!session.questionIds.includes(question.id)) return { accepted: false, reason: "not-in-session" };
    if (Object.prototype.hasOwnProperty.call(session.answers, question.id)) return { accepted: false, reason: "already-answered" };
    const correct = evaluate(question, answer);
    session.answers[question.id] = { answer: answer, correct: correct };
    session.state = "answered";
    return { accepted: true, correct: correct };
  }
  function advance(session) {
    if (session.state !== "answered") return session;
    if (session.currentIndex >= session.questionIds.length - 1) session.state = "completed";
    else { session.currentIndex += 1; session.state = "in_progress"; }
    return session;
  }
  function expire(session) {
    if (session.state === "in_progress" || session.state === "answered") session.state = "completed";
    return session;
  }
  function scoreSession(session) {
    const records = Object.values(session.answers || {});
    const attempted = records.length;
    const correct = records.filter((r) => r.correct).length;
    const total = (session.questionIds || []).length;
    return {
      total: total, attempted: attempted, correct: correct,
      incorrect: attempted - correct, unanswered: total - attempted,
      accuracyPercent: attempted ? Math.round((correct / attempted) * 100) : 0,
      label: "Practice score — not an official competition score"
    };
  }
  function csvEscape(value) {
    const s = String(value == null ? "" : value);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function sessionCsv(session, questionsById, elapsedMs) {
    const score = scoreSession(session);
    const lines = ["mode,total,attempted,correct,incorrect,unanswered,accuracy_percent,elapsed_seconds,score_label"];
    lines.push([session.mode, score.total, score.attempted, score.correct, score.incorrect,
      score.unanswered, score.accuracyPercent, Math.round((elapsedMs || 0) / 1000), score.label].map(csvEscape).join(","));
    lines.push("question_id,reference,result");
    for (const id of session.questionIds) {
      const q = questionsById[id] || {};
      const rec = session.answers[id];
      lines.push([id, q.reference || "", rec ? (rec.correct ? "correct" : "incorrect") : "unanswered"].map(csvEscape).join(","));
    }
    return lines.join("\n") + "\n";
  }
  const STORAGE_KEY = "point-township-quizzing-v1";
  function emptyProgress() { return { version: 1, chaptersDone: [], missedIds: [], sessionsCompleted: 0, lastScore: null }; }
  function validateProgress(value) {
    if (!value || typeof value !== "object" || value.version !== 1) return emptyProgress();
    const clean = emptyProgress();
    if (Array.isArray(value.chaptersDone)) clean.chaptersDone = [...new Set(value.chaptersDone.filter((n) => Number.isInteger(n) && n >= 1 && n <= 21))];
    if (Array.isArray(value.missedIds)) clean.missedIds = [...new Set(value.missedIds.filter((s) => typeof s === "string"))].slice(0, 500);
    if (Number.isInteger(value.sessionsCompleted) && value.sessionsCompleted >= 0) clean.sessionsCompleted = value.sessionsCompleted;
    if (value.lastScore && typeof value.lastScore === "object") clean.lastScore = value.lastScore;
    return clean;
  }
  return { hashSeed, seededShuffle, normalizeAnswer, evaluate, filterQuestions, selectQuestions,
    createSession, startSession, submitAnswer, advance, expire, scoreSession, csvEscape,
    sessionCsv, STORAGE_KEY, emptyProgress, validateProgress };
});
