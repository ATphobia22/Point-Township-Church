# Point Township Church website — full redesign and delivery roadmap

**Status:** Landed on `main` 2026-12-19 with implementation progress below; not a completion report for approval-gated items

> **2026-12-19 implementation update (honest status).** Done: Phase 0 audit
> (`docs/audit-and-content-register.md`, findings with severity/disposition);
> content register marking verified vs awaiting-confirmation; Teen Bible
> Quizzing John practice experience (`quizzing.html`, original questions,
> practice-only scoring, local-only progress); build/deploy hardening
> (staged Pages artifact, filtered public content, view-query regression tests,
> link/asset checks in CI). **Not done / still gated:** three design directions
> and explicit design selection before any wholesale redesign (Phase 1);
> church-leadership confirmation of local content, pastor welcome, events,
> photos, sermons, testimonies (Phase 2); district written confirmation of quiz
> translation edition, rules, scoring, schedule, eligibility (Phase 4 exit);
> leadership sign-off and real-device manual verification (Phase 5). No
> approval is claimed where none exists.
**Target branch:** `main`  
**Research baseline:** 2026-12-19  
**Deployment target:** GitHub Pages at https://atphobia22.github.io/Point-Township-Church/

## 1. Mission and product outcome

Deliver a trustworthy, welcoming, mobile-first digital front door for Point Township Church of the Nazarene in Mount Vernon, Indiana. The experience must help a first-time visitor understand who the church is, find a safe next step, engage Scripture, request prayer through an explicitly private and approved channel, discover ministries, and connect with church leadership. It must also provide a substantial Teen Bible Quizzing experience for the 2026–27 John season.

The redesign is not a reason to replace the project's useful static-site architecture with an unnecessary server stack. Preserve GitHub Pages, the static deployment model, low dependency count, Progressive Web App (PWA) behavior, offline shell, existing curated resources, and established content-approval boundaries unless a separately approved technical decision demonstrates a compelling need.

## 2. Non-negotiable constraints

1. **No production changes during design selection.** Capture and audit the current live site, produce three materially distinct visual directions, and obtain an explicit selection before implementation.
2. **Church truth over invented content.** Do not invent worship times, staff, events, ministry meeting schedules, contact channels, program availability, district dates, quiz rules, or leader endorsements. Mark items awaiting confirmation and keep them unpublished.
3. **No online giving.** Do not add donation buttons, payment processors, giving checkout, fundraising forms, or implied giving workflows.
4. **Privacy and safeguarding first.** Do not collect, publish, or expose children's names, contact details, quiz performance, prayer requests, pastoral care details, or testimony drafts without a church-approved, privacy-reviewed workflow and required consent. Public repository content and the generated SQLite database are public.
5. **Static-first architecture.** Prefer HTML, CSS, and progressively enhanced JavaScript. Do not introduce a database-backed visitor portal, login system, analytics tracker, or external API dependency without a documented decision, threat review, operating owner, and approval.
6. **No copied third-party code or content.** Use external services by link unless written permission and a technical integration review establish otherwise. Create original quiz questions; do not scrape or republish official question banks, copyrighted Bible text, study guides, or publisher media.
7. **Accessible by design.** Target WCAG 2.2 AA; keyboard operation, visible focus, reduced motion, semantic landmarks, accessible names, contrast, responsive zoom/reflow, and screen-reader announcements are release requirements.
8. **Offline honestly.** Cache only approved static assets and explicitly cacheable study progress. Clearly label network-required features; never imply first-time offline Bible text, remote video, or third-party services work offline.
9. **Consent-gated media.** Publish church-owned photographs, identifiable people, children's media, sermons, testimonies, and pastoral messages only after rights, consent, safeguarding, and church approval are recorded.
10. **No false release claims.** A pull request, passing unit tests, or a successful build is not proof of visual, accessibility, browser, or production verification. Record each check separately.

## 3. Existing baseline to preserve and inspect

The current repository includes:
- Static church pages: homepage, Bible reader, prayer, resources, media, testimonies, and offline page.
- `content/site-content.json` as the church content source, Pages CMS configuration, and approval flags.
- SQLite generation and publication filters in `scripts/build_database.py` and `db/schema.sql`.
- Site validation and database tests in `scripts/validate-site.mjs` and `scripts/test_database.py`.
- GitHub Pages deployment workflow in `.github/workflows/deploy.yml`.
- PWA manifest and service worker.
- Curated Our Daily Bread and Bible engagement links, public Facebook media permalinks, district and denominational links, and existing privacy boundaries.

Before modifying any of these, inspect their current contracts and tests. Do not regress existing pages or discard church-supplied content. Keep the existing open pull request #1 separate; this roadmap branch must not rewrite or close it.

## 4. Delivery sequence and gates

### Phase 0 — project audit and baseline capture

**Work**
- Capture representative desktop and mobile screenshots of the live site and all current primary journeys.
- Inventory every route, navigation item, reusable component, content source, external link, form, embedded player, service-worker cache entry, and generated asset.
- Run the existing database tests, site validator, syntax checks, workflow checks, and a local static preview.
- Inspect current GitHub Pages deployment state and identify any mismatch between repository `main` and the published site.
- Record current accessibility, performance, responsive, metadata, and broken-link findings.
- Identify duplicated content, stale links, misleading claims, content gaps, and confusing navigation.

**Exit criteria**
- Baseline screenshots and route inventory are recorded.
- Every finding has severity, affected route, evidence, and proposed disposition.
- Existing checks have a recorded pass/fail baseline; no unexplained failure is silently treated as pre-existing.

### Phase 1 — information architecture and three design directions

**Work**
- Define the primary audiences and tasks: first-time visitors, current members, parents, teens/quizzers, coaches, ministry volunteers, and people seeking prayer or spiritual conversation.
- Create three genuinely distinct visual directions, not color-only variants. Each direction must show desktop and mobile homepage, navigation, a ministry/resource view, and the teen quizzing entry point.
- Evaluate each against warmth, clarity, local church identity, readability, accessibility, content density, mobile navigation, maintainability, and fit with existing church photography.
- Obtain an explicit church/user selection before detailed implementation.
- Define the sitemap, reusable design tokens, typography, image treatment, navigation model, and content hierarchy for the selected direction.

**Exit criteria**
- Three reviewable directions are presented with trade-offs.
- One direction is explicitly selected.
- The sitemap and component inventory are approved.
- No production implementation begins before selection.

### Phase 2 — content, ministry, and governance confirmation

**Work**
- Reconfirm address, phone, worship/service information, pastoral attribution, current ministry contacts, and all locally advertised activities with church leadership.
- Confirm which ministries are active and which are informational links only.
- Confirm who may approve events, sermons, testimonials, photographs, youth information, and pastoral messages.
- Establish an owner and review cadence for external links, schedules, district dates, and seasonal content.
- Confirm whether the church wants any secure submission workflow. If none is approved, retain local-only copy helpers and public phone/contact pathways.

**Exit criteria**
- A content register marks every item as verified, awaiting confirmation, or excluded.
- Named content owners and approval rules are documented.
- No private or unapproved information is placed in public repository content.

### Phase 3 — church website implementation

**Work**
- Implement the selected responsive visual system and shared navigation/footer across all public pages.
- Refine homepage storytelling and calls to action around visit, worship, Scripture, prayer, discipleship, and connection.
- Organize About/Beliefs, Visit/Contact, Ministries, Bible/Prayer, Watch & Listen, Resources, Testimonies, and Teen Quizzing into a clear information architecture.
- Integrate ministry pathways: Nazarene identity and beliefs; NDI/disciple-making; NMI/missions; NYI/youth; evangelism and prayer; Alpha/Alpha Youth; BLESS neighbor engagement; Gloo as an optional external communications resource; district and denominational resources.
- Use plain-language descriptions and clearly identify third-party destinations. Do not imply Point Township has an active Alpha group, Gloo account, BLESS roster, or district program unless leadership confirms it.
- Keep ODBM, Facebook, Alpha, Gloo, BLESS, Nazarene, and district content hosted by their owners; link out rather than scraping or rehosting.
- Keep forms honest: state what happens to submitted/copied text, whether anything is stored, and who receives it.
- Preserve or improve PWA installability, offline fallback, local time handling, metadata, and page-level cache invalidation.

**Exit criteria**
- All approved routes are implemented and linked.
- All public content is sourced and approved.
- No giving/payment UI exists.
- Every form and external integration has an accurate privacy and ownership description.

### Phase 4 — Teen Bible Quizzing: 2026–27 John season

**Work**
- Deliver a dedicated quizzing landing page, study center, original quiz engine, scoring tools, and parent/coach resource area. See `docs/teen-bible-quizzing-2026-27.md` for the functional specification.
- Build study units by John chapter/section with references, learning objectives, review prompts, and original question sets.
- Build quiz modes for practice, timed rounds, review, and coach-led group sessions without requiring accounts.
- Implement configurable scoring and rule profiles only after the local district/competition authority confirms the current rule set.
- Provide accessible keyboard-first controls, clear timer state, answer feedback, review mode, and deterministic score calculation.
- Support printable practice sheets and export of non-sensitive session summaries without transmitting quizzer identities.
- Keep all learner progress on-device by default; explain storage and clear-data controls.
- Provide parents and coaches with orientation, study rhythm, safeguarding/privacy notes, accessibility guidance, and official external links.

**Exit criteria**
- Functional acceptance cases in the quizzing specification pass.
- Scoring is tested against approved sample scenarios and current rules.
- No learner account, leaderboard, public ranking, or child profile is introduced by default.
- Every quiz item is original, editorially reviewed, and mapped to a verifiable Scripture reference.

### Phase 5 — verification, hardening, and release

**Automated checks**
- Existing database builder and tests.
- Site validator, HTML parsing, JSON-LD validation, JavaScript syntax checks, link and asset checks.
- Unit tests for quiz scoring, timing, question selection, answer evaluation, persistence, and export.
- Regression tests for navigation, PWA manifest/service worker, offline fallback, and all current public routes.
- Accessibility automation as a supplement to manual keyboard and screen-reader testing.
- Build/deployment workflow validation on the pull request branch.

**Manual checks**
- Desktop and mobile visual comparison against the selected direction.
- Keyboard-only completion of every primary journey and quiz mode.
- Screen-reader review of menus, dialogs, timer announcements, question feedback, validation errors, and score summaries.
- Contrast, zoom/reflow, reduced motion, touch target, and focus visibility checks.
- Offline first visit, repeat visit, stale-cache update, and recovery after reconnect.
- Cross-browser smoke tests on current Chrome, Firefox, Safari, and mobile Safari/Chrome where available.
- Verify all public links and church facts with the appropriate source owner.
- Confirm no personal learner/prayer/pastoral data is sent to third parties.

**Exit criteria**
- All required automated checks pass on the exact PR head commit.
- Manual verification evidence is recorded with browser/device and date.
- No critical/high accessibility, privacy, safeguarding, security, or functional defects remain.
- Church leadership signs off on public content and media.
- Deployment occurs only after merge approval and a verified Pages workflow run.
- Post-deploy smoke test confirms the published site matches the merged commit.

## 5. Work breakdown by domain

| Domain | Deliverables | Primary acceptance evidence |
|---|---|---|
| Visual design | Audit, 3 directions, selected design tokens, page prototypes | Screenshots, decision record, accessibility review |
| Information architecture | Sitemap, nav, page ownership, visitor journeys | Route matrix and link tests |
| Church content | Verified local facts, beliefs, ministry descriptions, contact paths | Approval register and source links |
| Ministry pathways | NDI, NMI, NYI, Alpha, BLESS, Gloo, evangelism, prayer, district resources | Link audit and accurate relationship labels |
| Bible and discipleship | Study resources and Bible engagement links | Scripture reference checks and rights review |
| Teen quizzing | John study center, quiz engine, score profiles, practice tools | Unit/integration tests and approved scoring fixtures |
| Parent/coach support | Guides, schedules only when verified, safeguarding resources | Leadership review and official-source links |
| Privacy and safeguarding | Data inventory, consent gates, retention and moderation policy | Threat/privacy review and negative tests |
| PWA/offline | Manifest, worker cache strategy, offline shell, versioning | Offline and update regression tests |
| Performance/SEO | Optimized images, metadata, structured data, stable URLs | Lighthouse/Web Vitals evidence and parser checks |
| Operations | CI, Pages deployment, content-owner process, rollback notes | Green workflow, deployment record, runbook |

## 6. Known research decisions and open verification items

### Teen quizzing cycle and translation

Official Nazarene Quizzing cycle references identify **2026–27 as John**. The denomination's Study the Word page says its English materials use the **1984 NIV**, while NYI Connect's youth quizzing page identifies the **2011 NIV**. This is a material mismatch. Before publishing competition-aligned questions, obtain written confirmation from the Southwest Indiana District quiz leadership about the edition and current rules used locally. Until then:
- Build original question prompts around chapter/verse references and paraphrased concepts.
- Do not quote extended copyrighted Bible text.
- Label all materials as church-created practice resources, not official district questions.
- Do not claim official rule compliance until confirmed.

### Southwest Indiana District

The district youth-quizzing page and registration portal are useful official starting points, but the surfaced season schedule was 2025–26 and is stale for the 2026–27 season. Reconfirm current dates, locations, fees (if any), registration, age/eligibility rules, contact person, and rule set with district leadership before publishing. Do not present a historic schedule or unverified form as current registration.

### Third-party ministry platforms

- Gloo: describe as an optional church communications platform; do not claim a Point Township account, connected CRM, or active messaging workflow.
- BLESS App: link to the official tool and explain the BLESS practices; never import neighbor names/addresses into this public site.
- Alpha / Alpha Youth: link to official exploration and leader resources; do not advertise a local course until church leadership confirms it is scheduled.
- Nazarene evangelism, prayer, preaching, and resurgence resources: link to official USA/Canada Region sources; do not present regional campaigns as locally adopted without approval.
- Nazarene Outreach portal: previously inaccessible during research; do not describe unverified features or integrations.

## 7. Risks and mitigations

| Risk | Impact | Mitigation / owner |
|---|---|---|
| Visual design selected without live audit | Rework and poor usability | Complete Phase 0 and show three distinct directions before implementation |
| Local schedule or ministry details are stale | Visitors receive incorrect information | Church leadership verifies every public claim and assigns a review owner |
| NIV edition mismatch | Quiz questions do not align with district competition | Written district confirmation; keep edition configurable and label practice content |
| Quiz rules/scoring assumptions are wrong | Misleading practice scores | Rule profile based on current official guidance; fixtures approved by quiz leadership |
| Child data exposed in public repo or analytics | Safeguarding and privacy harm | No accounts or public profiles; local-only progress; no tracking by default |
| Copyright infringement | Legal and reputational harm | Original questions; short references; link to licensed publisher/official resources |
| Static hosting mistaken for secure form backend | Private data exposed or lost | No server submission claim; secure workflow requires separate approved architecture |
| External APIs or embeds fail/offline | Broken visitor journey | Link-based fallback, explicit network labels, no undocumented API dependency |
| Service worker serves stale pages | Broken or inconsistent release | Versioned cache strategy and automated update/offline regression tests |
| Overbuilt architecture increases maintenance | Volunteer burden | Static-first implementation and documented owner for each dependency |

## 8. Definition of done

The project is complete only when all of the following are true:

- [ ] Current live site audit and desktop/mobile baseline are documented.
- [ ] Three distinct visual directions have been reviewed and one selected.
- [ ] Sitemap, content owners, approval boundaries, and local facts are confirmed.
- [ ] All approved pages and ministry pathways are implemented in the selected direction.
- [ ] 2026–27 John study center and original quiz engine meet the dedicated functional specification.
- [ ] Current district translation, schedule, eligibility, rules, and scoring assumptions are verified.
- [ ] Parents/coaches resources and safeguarding guidance are published and reviewed.
- [ ] Existing Bible, prayer, media, testimonies, ODBM resources, database, CMS, and PWA behavior remain functional or have approved replacements.
- [ ] No online giving, unapproved form submission, child profiles, tracking, or private-data collection is introduced.
- [ ] Automated checks pass and manual accessibility, responsive, offline, and browser verification is recorded.
- [ ] Church leadership approves all public content and media.
- [ ] Pull request is reviewed and merged; Pages deployment succeeds; live smoke test matches the merge commit.

## 9. Research references

Official / primary:
- Nazarene Quizzing cycle and links: https://www.nazquizzing.org/pages/92-important-quizzing-and-nyi-links
- Nazarene Quizzing coach/quizzer/official resources: https://www.nazquizzing.org/pages/207-quizzing-quizzers-coaches-and-officials
- NYI Connect youth quizzing: https://nyiconnect.com/youth-quizzing/
- Church of the Nazarene Study the Word: https://nazarene.org/nyi/study-the-word/
- Southwest Indiana District youth quizzing: https://www.swidnazarene.org/youth-quizzing
- Southwest Indiana District registration portal: https://teenquiz.swidnazarene.org
- USA/Canada Region evangelism: https://usacanadaregion.org/evangelism-revivalism
- Bringing People to Jesus: https://usacanadaregion.org/cycle-of-resurgence/bringing-people-to-jesus
- USA/Canada Region youth resources: https://usacanadaregion.org/nyi/youth-resources
- Alpha USA: https://alphausa.org/
- BLESS App: https://app.blesseveryhome.com/
- Gloo: https://gloo.com/

Additional reviewed product/code references (concepts only; no code copied):
- https://github.com/MichaelParenti/NazQuizzing.org
- https://github.com/MichaelParenti/Quizzing-Scoresheets
- https://github.com/DeLsonJabberwo/trevecca-pedia

See also the existing repository research record at `docs/research-and-integrations.md`. Recheck all external links and current rules before release; this document records a dated research baseline, not a permanent guarantee of availability.
