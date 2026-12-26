# Site audit and content register — 2026-12-19

Audit of `main` at `7342135` (live site byte-matched that commit) before the
2026-12-19 finishing work. Severity, evidence, and disposition for each finding.
No headless browser was available in the audit environment; runtime checks were
static review, script compilation, exact SQLite page queries, link probes, and
local static-serve smoke tests. A real-device/browser pass remains the proof for
Facebook iframe rendering and PWA install prompts.

## Findings fixed in this change

| # | Severity | Finding | Evidence | Disposition |
|---|---|---|---|---|
| 1 | High | SQLite views `public_testimonies`/`public_facebook_media` omitted `sort_order`, but `media.html`/`testimonies.html` order by it — every query failed; testimonies always showed “temporarily unavailable”, media silently fell back to JSON | `db/schema.sql` view definitions vs page queries | Added `sort_order` to both views; build + tests + CI now execute the exact page queries |
| 2 | High | Raw `content/site-content.json` was served by the site, exposing unapproved pastor welcome, draft event, and any future unconsented testimonies, defeating approval gates | `index.html`/`media.html` fetched raw CMS JSON | CI now generates filtered `content/site-content.public.json` (published+verified events, approved sermons/gallery/media, pastor welcome only when both approvals true, testimonies never included); pages and service worker use it; raw file is not staged. Note: the raw file remains in the public GitHub repo, so editors must still only enter publication-ready, consented material |
| 3 | Medium | Pages artifact uploaded the whole repo (`path: .`, ~6.7 MB): stale 3.7 MB standalone HTML duplicate, 2.7 MB zip, pastor-welcome draft, scripts, docs | Verified live HTTP 200 for the legacy HTML and zip | Workflow stages only site files into `_site` (~221 KB + generated DB/public JSON + approved gallery/sermon media) and asserts the zip/raw CMS/draft are absent. Legacy files remain in the repo (snapshot push cannot delete); removing them is a maintainer decision |
| 4 | Medium | Workflow built on `odbm-resources-podcast-integration` (could never deploy), held `pages:write`/`id-token:write` in the build job, uploaded artifacts on PRs, `cancel-in-progress: true` could cancel a production deploy | `.github/workflows/deploy.yml` | Trigger is `main` + PRs to `main` + manual; deploy permissions moved to the deploy job; staging/configure/upload gated to non-PR `main`; cancel-in-progress off |
| 5 | Medium | Gallery/portrait URLs would 404 on the project subpath: `.pages.yml` media output was root-absolute and `safeImage()` only accepted that form | Probe of `https://atphobia22.github.io/assets/...` → 404; gallery empty today | CMS output is now relative `assets/church-gallery`; `safeImage()` accepts/normalizes both forms |
| 6 | Medium | `.pages.yml` did not declare `id`/`metadata_verified` on facebook_media — a CMS save could strip them and break validation/IDs | Schema comparison | Both fields declared with guidance labels |
| 7 | Low | `media.html` early return hid the sermon library when no Facebook videos existed | Code path review | Return removed; only archive rendering is guarded |
| 8 | Low | Bible reader race: rapid chapter changes could display a chapter not matching the selects; dead `renderVerses()` duplicate remains noted | `bible.html` `loadChapter()` | Request-token guard added after fetch |
| 9 | Low | Service worker intercepted Range/audio/video requests (future sermon media playback would break on 206 cache.put) and cached non-200 responses | `service-worker.js` fetch handler | Range/audio/video bypass; only HTTP 200 cached; cache versions bumped; quizzing page/assets precached |
| 10 | Low | Validator froze content counts (exactly 20 videos / 0 testimonies) — first legitimate CMS addition would block deploys; no local-link or precache checks | `scripts/validate-site.mjs` | Counts became invariants (uniqueness, approval/consent, unverified labeling); added local link/asset existence, service-worker precache existence, no-giving on all pages, public-content leakage checks, quizzing checks |
| 11 | Low | `build_database.py` fail-open defaults: missing `metadata_verified` stored as verified; missing `media_type` defaulted to `live_replay`; testimony `sort_order: null` crashed | Code review | Defaults now fail closed (unverified; media without type skipped with warning); sort_order coerced with warning |
| 12 | Low | README literal `\n` merged two bullets; preview instructions omitted DB/public-JSON build | `README.md:75` | README rewritten (see below) |
| 13 | Low | Published events never expired from the homepage | `index.html` event filter | Events before today's America/Chicago date are hidden |
| 14 | Info | Manifest theme color differed from page meta theme color | `manifest.webmanifest` vs pages | Aligned to `#172d27` |

## Verified clean (no action)

- All inline scripts compile; every `getElementById` target exists; no duplicate
  IDs, inline handlers, or `javascript:` URLs; all `target="_blank"` links carry
  `rel="noopener"`.
- Every internal link/anchor/asset resolves, including cross-page anchors.
- External links returned 200 after redirects (Nazarene, district, ODBM,
  GetBible KJV API, Facebook plugin embeds, sql.js CDN). Facebook profile/reel
  URLs return 400 to unauthenticated bots — a bot-block, not evidence of broken
  links; the six church-supplied videos resolve (200) but titles/dates remain
  behind login, so they stay labeled metadata-unverified.
- Local quality gate passed before and after: database build/tests, site
  validator, shell syntax, plus new quizzing unit tests.

## Known limitations / remaining decisions

- **Design selection:** no wholesale visual redesign was done. The roadmap's
  three-direction step still awaits the user's/church's explicit selection;
  this change refined within the existing visual system.
- **PWA icons:** only an SVG icon ships; Chromium installability prefers PNG
  192/512 and Safari ignores SVG icons. Generating PNG icons from the church
  mark is a small follow-up.
- **Offline database:** sql.js loads from cdnjs, so media/testimonies database
  features need network on first use despite the precached SQLite file.
  Vendoring sql.js locally is a follow-up decision (adds ~1 MB).
- **Legacy files in repo:** the standalone HTML duplicate and zip are no longer
  deployed, but remain in git history/repo until a maintainer deletes them.
- **PR #1** (`feat/official-church-site`, older conflicting `public/` build)
  was left untouched; disposition (close/supersede) is the owner's decision.
- **PR #4** planning docs were landed on `main` with status updated; the PR can
  be closed as superseded once this lands.

## Content register (verified vs awaiting confirmation)

| Item | Status | Source / gate |
|---|---|---|
| Church name, address 12611 Bonebank Road, Mount Vernon, IN 47620, phone (812) 838-5182 | Verified public | Southwest Indiana District profile; README |
| Beyond the Walls, 424 Vine Street | Published on site; confirm schedule by phone | Site copy instructs callers to confirm |
| Sunday School 9:00 a.m. / Worship 9:45 a.m. | Published schedule; reconfirm with leadership before changes | Homepage visit section |
| Pastor name Rev. Bryan Thompson | District-listed | District profile |
| Pastor welcome message | **Approved and published** 2026-12-19 by Anthony Tucker | CMS approval flags true |
| Christmas Eve service 2026-12-24 | **Verified and published** 2026-12-19 by Anthony Tucker | CMS `status: published`, `verified_by_church: true` |
| Sermons | 5 verified Facebook Live teachings published 2026-12-19 | Titles/dates observed via Facebook connector |
| Gallery, testimonies | Publishing approved 2026-12-19; **content not yet supplied** (photos/testimony texts with consent) — empty states shown, nothing invented | No assets in repo |
| Facebook Live URL | Set to most recent verified Live replay (Why Christmas? Why Jesus?, 2026-12-15) | Observed `entlivestandalonevideo` via Facebook connector |
| 14 Facebook reels | Page-authored, approved, canonical permalinks | Public feed verification |
| 6 church-supplied videos | **Titles/dates verified** 2026-12-19 via Facebook connector; one duplicate (Christmas Hope) held unpublished | All Live replays |
| Teen quizzing: John 2026–27 | NYI/Foundry: 2011 NIV; Study the Word: 1984 NIV (conflict unresolved); SWID calendar lists 2026–27 Teen Quiz dates (Brazil, St. Bernice, Northside, Rockville, Columbus First, Spencer First); official format 20 toss-ups, 20/10 scoring noted on page; **written district confirmation still awaited** | Checked 2026-12-19: nyiconnect.com/youth-quizzing, swidnazarene.org/youth-quizzing + district calendar |
| Online giving | Intentionally absent | Standing policy, enforced by validator |

Content owners: church leadership approves events, sermons, photos, testimonies,
and pastoral messages; designated GitHub-authorized editors maintain Pages CMS;
district quiz leadership owns translation/rules/schedule confirmation.


## 2026-12-19 follow-up — Teen Bible Quizzing season verification

The Point Township Church repository is the canonical source for the public church site and `quizzing.html`. Added a sourced district schedule/rules section, a separate translation explanation, leadership contacts, a written confirmation email/tracker, and an independent per-question review ledger.

| Finding | Evidence | Disposition |
|---|---|---|
| National competition translation was described as unresolved | USA/Canada NYI Q2025 §4.1 and NYI Connect both specify NIV 2011; Study the Word separately says its English study materials use NIV 1984 | Corrected distinction; local SWID confirmation still pending |
| District schedule host ambiguity | 2026–27 schedule PDF says Nov 14 Point Township; live district events calendar says Northside Community | Both sources shown; district decision pending |
| March finals location ambiguity | 2026–27 PDF says Brazil; live district calendar says TBD | Both sources shown; district decision pending |
| Prior-year FAQ risked being treated as current eligibility/fee policy | 2025–26 FAQ describes grades 6–12, 1–5 team, Friday registration and $5 fee; national Q2025 assigns local eligibility decisions to district leadership | Explicitly historical only; written 2026–27 confirmation requested |
| Practice bank lacked an actionable reviewer ledger | All authored questions are currently marked awaiting second reviewer / reviewer unassigned | Added per-question register; no reviewer sign-off fabricated |
| Parent/coach and leadership confirmation process needed an artifact | Primary, tournament and technology contacts listed in current schedule PDF | Added ready-to-send email and response tracker |

**Remaining external release gates:** receive written SWID confirmation; complete independent review of every question against the confirmed edition; resolve the Nov 14 and Mar 13 source conflicts; confirm local time-zone interpretation, eligibility, registration, fees and any local rule modifications. These cannot be truthfully completed by editing repository text alone.

**Repository-wide follow-ups still visible in the existing audit:** real-device/browser verification for Facebook embeds and PWA install behavior; confirm/remove the stale standalone HTML and ZIP artifacts from the repository; supply approved church-owned gallery images and testimony content with consent; add PNG app icons and a vendored offline database library. See the existing findings above for evidence and scope.

## 2026-12-25 follow-up — deploy break and recovered sanctuary photo

| # | Severity | Finding | Evidence | Disposition |
|---|---|---|---|---|
| 15 | High | Every push since 2026-12-24 failed validation, so new content never passed the publish gate | Actions runs 51574572439 and 51789029680: `index.html references missing local file: assets/church-gallery/youre-welcome-here.jpg` | The sanctuary photo was already on the live Cloudflare site (commit message had noted the binary never reached git). Recovered that exact JPEG into `assets/church-gallery/youre-welcome-here.jpg` |
| 16 | Medium | Look Back (`history.html`) was not copied into the GitHub Pages `_site` bundle and was missing from inner-page navigation and the validator | `.github/workflows/deploy.yml` stage list; navs on bible/prayer/media/testimonies/resources/quizzing | Page is now staged, precache-checked, and linked as Look Back from every inner page |
| 17 | Medium | After the repository was made private, `actions/configure-pages` failed with "Get Pages site failed" and turned the whole workflow red even when tests passed | Actions run 51416353066 | Pages setup tries enablement, but a Pages outage no longer fails validation. The public site remains the Cloudflare deployment |
| 18 | Low | A 3.7 MB scraped HTML duplicate and a 2.7 MB pages zip were still in the repository root | Prior audit items 3 and the 2026-12-19 follow-up | Removed from the tree. They were never part of the staged site |

The welcome photo alt text matches the recovered image: beige gable, black cross, steeple, blue sky. No new church facts were invented.
