# Teen Bible Quizzing — 2026–27 John season

**Status:** Implemented as a single consolidated `quizzing.html` practice experience 2026-12-19 (study center, six practice modes, practice-only scoring, local-only progress, printable sheet, anonymized CSV, parent/coach section); district confirmation still outstanding

> Implementation note: the five recommended routes were consolidated into one
> page with all capabilities discoverable, per this spec's allowance. Scoring
> remains transparent learning-mode scoring (correct/attempted + accuracy)
> labeled "not an official competition score" until the district confirms a
> rule profile. Questions are original and paraphrased with references; a
> second-reviewer pass and district translation/rules confirmation remain
> required before any competition-aligned claim.
**Audience:** Teen quizzers, parents/guardians, coaches, quizmasters, and church leaders  
**Season book:** Gospel of John  
**Deployment constraint:** Static GitHub Pages; no accounts or private server assumed

## 1. Product goals

Create a high-quality church-hosted learning and practice experience that helps teens:
- Read and understand the Gospel of John in context.
- Build recall through short, repeatable practice sessions.
- Prepare for quiz-style questions without confusing practice material with official district question banks.
- Review missed questions and Scripture references.
- Practice individual and coach-led group rounds.
- Understand parents' and coaches' role in encouragement, safe participation, and discipleship.

The experience should encourage Scripture engagement and Christlike discipleship, not merely speed or competition.

## 2. Authority, source, and copyright rules

- The official Nazarene quizzing cycle identifies 2026–27 as the Gospel of John.
- Current sources disagree on the English NIV edition: the denomination's Study the Word resource identifies NIV 1984, while NYI Connect identifies NIV 2011. Obtain local district confirmation before describing materials as competition-aligned.
- The Southwest Indiana District page surfaced a 2025–26 schedule, which is stale for this season. Obtain a current schedule and rules directly from district leadership.
- Use official resources as external links. Do not scrape, copy, rehost, or reverse engineer official question banks, proprietary study materials, copyrighted workbook content, or question-generator assets.
- Author all local question content from scratch. Prefer original wording, concise paraphrases, and chapter/verse references. Do not reproduce long Bible passages from copyrighted translations.
- Every item must carry a source reference (John chapter and verse range), a difficulty level, a question type, an editorial review state, and a content version.
- Do not claim endorsement, affiliation, or official compliance beyond what the district has confirmed.

## 3. Information architecture

Recommended routes:
- `quizzing.html` — season landing page, program explanation, study progress overview, next steps, and verified district links.
- `quizzing-study.html` — John study center with chapter navigation, reading goals, topic summaries, and review sets.
- `quizzing-practice.html` — practice engine with mode selection and accessible quiz flow.
- `quizzing-scores.html` — session score sheet, team/individual scoring where approved, printable view, and local export.
- `quizzing-parents-coaches.html` — orientation, study rhythm, coach facilitation, parent support, safeguarding, and official resources.

The exact route structure may be consolidated after the design direction is selected, but all capabilities in this specification must remain discoverable.

## 4. Study center requirements

### John book structure
- Organize study content by all 21 chapters.
- Provide chapter-level reading objectives, original summaries, key themes, character/setting context, and references to important events and teachings.
- Provide progressive study units that can be used independently or as a sequential plan.
- Provide original review prompts and recall questions with verse references.
- Include a clear distinction between an editorial summary, a Scripture reference, and a direct quotation.
- Where full chapter text is offered, use a verified public-domain translation or a properly licensed source. Otherwise link to an authorized Bible provider and do not mirror copyrighted chapter text.
- Make chapter navigation keyboard accessible and preserve reading position without collecting identity.

### Study progression
- Support a simple user-controlled completion marker per chapter or unit.
- Show progress as a count/percentage calculated locally.
- Allow reset of all saved progress with a clear confirmation.
- Explain that browser-local progress may be lost when site data is cleared or another device/browser is used.
- Do not transmit progress or identify a quizzer.

## 5. Quiz engine functional requirements

### Practice modes
1. **Quick practice:** short configurable set, default 10 items.
2. **Chapter practice:** questions restricted to selected John chapter(s).
3. **Topic practice:** questions grouped by editorially defined topic.
4. **Timed round:** time-limited round using a verified, configurable rules profile; until verified, label as practice timing only.
5. **Review missed:** revisit questions missed in prior local sessions.
6. **Coach-led session:** facilitator selects a question set and runs a shared in-person session; no network multiplayer or student accounts are required for the first release.

### Question types
- Multiple choice with one correct answer.
- True/false where the distinction is textually clear.
- Short-answer recall with exact or normalized accepted answers.
- Reference identification (book/chapter/verse) where appropriate.
- Quiz-bowl/competition style only after district rules and formats are confirmed.

### Question record contract

Each authored question must contain:
- Stable unique ID.
- Season and book identifier.
- Chapter and verse reference (start/end).
- Original prompt text.
- Question type.
- Answer choices when applicable.
- Canonical answer and accepted variants.
- Brief explanation and source reference.
- Difficulty.
- Topic tags.
- Editorial status and reviewer.
- Content revision identifier.

Questions in a session are selected deterministically from the selected filters and a seeded shuffle so a session can be reproduced during debugging. The production interface may randomize order for practice, but test fixtures must use a fixed seed.

### Answer evaluation
- Multiple choice: compare stable choice IDs, not displayed labels.
- True/false: strict boolean comparison.
- Short answer: trim surrounding whitespace, normalize Unicode, and apply case folding. Do not silently remove meaningful punctuation or accept ambiguous substrings.
- Accepted variants must be explicitly authored and tested.
- Show correctness, explanation, and Scripture reference after the user submits.
- Provide a review queue for missed questions.

### Session state machine
- `ready` → `in_progress` → `answered` → `completed`.
- A timed session also tracks a monotonic elapsed-time source while active.
- Prevent double submission and score mutation after completion.
- Timer expiration must produce a deterministic terminal state and must not submit an answer the user did not choose.
- Pause/resume behavior must be explicit; if a pause is not allowed by the selected rules profile, disable it and explain why.
- Reload recovery is optional and must be implemented only if state serialization is deterministic and does not expose personal information.

## 6. Scoring and rule profiles

Do not invent current district rules. Model scoring as data, not hard-coded assumptions:
- Rule profile ID and revision.
- Source URL and verification date.
- Question/round format.
- Points for correct response.
- Penalties, bonuses, toss-ups, team score behavior, time limits, and tie-breakers only when confirmed by official current documentation.
- Whether a profile is an official competition profile or a church-created practice profile.

Until a district-confirmed profile exists, ship only transparent learning-mode scoring (e.g., correct / attempted and accuracy percentage) and clearly label it **practice score — not an official competition score**.

### Scoring invariants
- Score is derived from submitted answer records, never incremented from display state alone.
- A question contributes at most once to a session score.
- Invalid or repeated submissions do not change score.
- A completed session is immutable.
- Bonus and penalty calculations use integer arithmetic and explicit rule-profile inputs.
- Score totals must reconcile with the answer ledger.
- All score calculation functions are pure and covered by boundary tests.

## 7. Score sheet and export

- Show attempted, correct, incorrect, unanswered, accuracy, and elapsed time.
- If team/quizzer scoring is enabled after rule approval, provide a printable score sheet with team and quizzer rows, round totals, and any approved bonus/penalty columns.
- Allow CSV export of an anonymized session summary and a print-friendly view.
- Do not include student names, email addresses, birth dates, school, or other identifiers in export by default.
- Do not store score sheets in the public repository or public SQLite catalogue.
- Provide a clear distinction between an individual practice score and an official tournament result.

## 8. Parent and coach resource area

Include:
- What Teen Bible Quizzing is and how it supports Bible study, discipleship, fellowship, and mission.
- A parent/guardian overview of expectations and healthy encouragement.
- A coach guide for building a sustainable study rhythm, facilitating review, and supporting teens with different learning needs.
- A suggested weekly study cadence that is explicitly a sample, not a church schedule.
- Guidance for safe communication, transportation, supervision, photography, consent, and reporting concerns, aligned with church policy.
- Accessibility guidance and accommodations discussion.
- A checklist for confirming local district dates, registration, eligibility, translation edition, rule profile, and contact person.
- Official Nazarene and district links with last-checked dates.

Do not publish names, phone numbers, email addresses, or personal contact details of minors. Do not publish an unconfirmed local meeting schedule.

## 9. Privacy, safeguarding, and security

- No student accounts, passwords, profiles, public leaderboards, public rankings, chat, direct messaging, or tracking pixels.
- Local browser storage only for progress and non-identifying practice history. Use a namespaced, versioned key and validate stored data before use.
- Offer a visible reset/clear-data action.
- Do not transmit question responses, progress, names, or scores to a third party.
- Do not include personal learner data in URL query strings, analytics, logs, or exports.
- Treat all content in the static repository and SQLite database as publicly readable.
- Avoid asking for names or personal details in the practice experience.
- Add a content-safety review for every question and explanation; avoid trick wording and ambiguous interpretations.
- Any future online group features require a separate product brief, threat model, church safeguarding approval, parent/guardian consent model, data retention policy, moderation plan, and secure server-side architecture.

## 10. Accessibility and UX

- Entire quiz can be completed with keyboard only.
- Every option is a real semantic control with a programmatic label.
- Focus is visible and moves predictably after answer submission and between questions.
- Timer status is available to screen readers without announcing every second; provide meaningful milestone/expiry announcements.
- Never rely on color alone to communicate correct/incorrect.
- Respect `prefers-reduced-motion`.
- Support 200% zoom and narrow mobile widths without horizontal scrolling.
- Provide adequate touch targets, readable text, contrast, and error prevention.
- Avoid unnecessarily short timers; make timing configurable and provide untimed study mode.
- Ensure question text, answer controls, feedback, and score summary remain understandable without animation or sound.

## 11. Offline and PWA behavior

- Cache the static quizzing shell, approved question dataset, and required local assets.
- Version the cache and delete obsolete caches safely on activation.
- Provide a clear offline state and graceful recovery.
- Keep remote Bible text, external district links, embedded video, and third-party resources explicitly network-dependent.
- Validate that an update replaces the question dataset and UI consistently without mixing incompatible versions.
- Do not cache personal information beyond local progress needed for the experience.

## 12. Test plan and acceptance criteria

### Unit tests
- Every question type's evaluator, including Unicode normalization, whitespace, case folding, accepted variants, and ambiguous-answer rejection.
- Deterministic question filtering and seeded selection.
- Scoring invariants, integer arithmetic, penalties/bonuses when configured, and ledger reconciliation.
- Session state transitions, double-submit prevention, timeout, pause/resume, and immutable completion.
- Storage schema validation, migration, corruption recovery, and clear-data behavior.
- CSV escaping and anonymized export.

### Integration and browser tests
- Start and complete every practice mode.
- Chapter/topic filters return only eligible questions.
- Review-missed returns the correct prior session items.
- Refresh and offline behavior preserve only intended local state.
- Timer and answer announcements work with keyboard and screen reader.
- Print view fits a normal page and remains legible.
- No unexpected network requests include user answers or identifiers.
- All links and routes work on desktop and mobile.

### Content QA
- Every question has a valid John reference.
- Every answer is supported by the referenced passage.
- No duplicate question IDs or accidental duplicate prompts.
- No copied official quiz-bank content.
- Translation-sensitive wording has been reviewed against the confirmed edition.
- A second reviewer checks every question before publication.

### Release acceptance
- District authority confirms translation edition, current rules, scoring, eligibility, schedule, and registration destinations.
- Church leadership approves the parent/coach guidance and safeguarding statements.
- All automated tests pass on the pull request head.
- Manual keyboard, screen-reader, mobile, offline, and print checks are recorded.
- No learner identity or progress is transmitted or published.

## 13. Official starting links

- Nazarene Quizzing cycle and NYI links: https://www.nazquizzing.org/pages/92-important-quizzing-and-nyi-links
- Quizzers, coaches, and officials: https://www.nazquizzing.org/pages/207-quizzing-quizzers-coaches-and-officials
- NYI Connect Youth Quizzing: https://nyiconnect.com/youth-quizzing/
- Church of the Nazarene Study the Word: https://nazarene.org/nyi/study-the-word/
- Southwest Indiana District Youth Quizzing: https://www.swidnazarene.org/youth-quizzing
- Southwest Indiana District teen registration portal: https://teenquiz.swidnazarene.org

All links, schedules, and rules must be rechecked with the official source before publication.
