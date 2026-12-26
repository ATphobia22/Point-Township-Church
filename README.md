# Point Township Church of the Nazarene — Church Website

A warm, accessible, mobile-first website for **Point Township Church of the
Nazarene** in Mount Vernon, Indiana — built for every generation of the church
family: seniors, parents, teens, children with their families, neighbors, and
first-time visitors.

**Live site:** https://point-township-church.atphobia22.workers.dev/
**Repository:** https://github.com/ATphobia22/Point-Township-Church
**Church:** 12611 Bonebank Road, Mount Vernon, IN 47620 · (812) 838-5182
**Beyond the Walls ministry:** 424 Vine Street, Mount Vernon, IN 47620
(please confirm off-site gathering times by phone)

Published Sunday schedule: Sunday School 9:00 a.m. · Worship 9:45 a.m.
Please call (812) 838-5182 to confirm before your visit, especially around
holidays and special services.

## Who this website is for, and what it does for them

- **First-time visitors and neighbors** — See Sunday times and the address
  right on the homepage, plan a visit (where to go, what to wear, what to
  expect), get directions, learn what Nazarenes believe in plain language,
  and call the church with one tap. No account, no pressure.
- **Church family and friends** — Worship information, ministries, verified
  upcoming events, the combined Point Township / Beyond the Walls Facebook
  page and video archive, daily devotional links, and ways to stay connected
  during the week.
- **Seniors and anyone who prefers large, clear text** — Large readable type
  (18px base), strong contrast, big 48px buttons and menu links, underlined
  links, visible keyboard focus, and reduced-motion support. See
  [`docs/design-notes.md`](docs/design-notes.md) for the research behind this.
- **Parents, teens, and coaches** — A Teen Bible Quizzing study center for the
  2026–27 Gospel of John season: all 21 chapters with summaries, original
  practice questions, and parent/coach guidance. No student accounts, no
  leaderboards, no tracking — progress stays on your own device.
- **Anyone seeking prayer or encouragement** — Guided prayer prompts, a
  private prayer-request composer that never sends or stores what you write,
  testimonies of God's work, and daily Scripture resources.
- **Ministry volunteers and leaders** — District and denominational resources
  (NDI discipleship, NMI missions, NYI youth), Bible-study materials, and a
  clear content-approval process so public information stays accurate.
- **Church administrators/editors** — A simple Pages CMS editor (below) to
  update events, sermons, photos, and approved announcements without touching
  code, with approval gates that keep unconfirmed items off the public site.

## How to use the website, page by page

### Home (`index.html`)
Start here. The top shows Sunday times, address, and a tappable phone number.
Sections cover welcome, worship, ministries, what we believe (including all 16
Nazarene Articles of Faith in an expandable overview), today's Our Daily
Bread devotional link (updates by Mount Vernon local date), verified upcoming
events, Facebook updates, Beyond the Walls, church photos (when approved
images are supplied), planning a visit, and contact details. Events, sermons,
photos, and any pastor welcome appear only after church approval — if a
section says "coming soon" or "no confirmed events yet," that is the honest
state, not a bug.

### Bible reader (`bible.html`)
Read the King James Version online: choose any of the 66 books and a chapter,
move with previous/next buttons, search within the chapter, and copy a verse
with its reference. Chapter text loads from an online Scripture service, so
first-time reading needs an internet connection; chapters you have opened can
be cached by the installed app for offline re-reading.

### Prayer (`prayer.html`)
Guided prayer using Adoration, Confession, Thanksgiving, Supplication, and
Listening, with themes for neighbors, families, Beyond the Walls, church
leaders, and the world. The request composer helps you write a prayer request
and copy it so **you** choose how to share it (for example by calling the
church). This page does not store, transmit, or email anything you write.
Please do not send highly sensitive information through public social media;
call the church for a private conversation.

### Watch & Listen (`media.html`)
The church's public Facebook video archive (reels and church-supplied videos,
each labeled honestly — short reels are not presented as full livestreams),
the official Our Daily Bread Podcast link, and approved sermon recordings
when the church publishes them. Videos play through Facebook's own player;
nothing is downloaded or re-hosted. If a current Facebook Live link has been
confirmed by an editor it appears here; otherwise use the Facebook Videos tab
linked on the page. Note: Facebook keeps new Live replays for 30 days, so
older broadcasts may no longer be available there.

### Bible study & ministry resources (`resources.html`)
A curated directory of Our Daily Bread Ministries resources: daily devotion,
podcast, reading plans, Discovery Series, Immerse, Center for Bible
Engagement, and Artos Academy. These open on the publisher's websites; their
content is not copied here, and availability/pricing is controlled by the
publisher.

### Testimonies (`testimonies.html`)
Read approved public testimonies (only stories with written publication
consent and church approval are ever shown). The "prepare your testimony"
helper is local-only: it formats your draft so you can copy and share it
privately with church leadership. It does not submit, email, or store your
story.

### Teen Bible Quizzing (`quizzing.html`)
For the 2026–27 season (Gospel of John):
1. **Study center** — all 21 chapters with original summaries, reflection
   prompts, and references. Read the chapter, then check it off; progress is
   saved only in your browser.
2. **Practice modes** — Quick (10 questions), Chapter, Topic, Timed
   (practice timing only, adjustable, pausable), Review missed, and
   Coach-led for group sessions. Questions are original and church-created,
   with explanations and Scripture references after every answer.
3. **Results** — a practice score (correct/attempted and accuracy), a
   printable practice sheet, and an anonymized CSV summary with no names.
4. **Parents & coaches** — encouragement, a sample weekly rhythm (not a
   church schedule), safeguarding/privacy notes, and official Nazarene and
   district links.

Important honesty note: these remain **church-created practice resources, not official district questions or scores**. The national Q2025 rules (effective August 2024), section 4.1, specify NIV 2011 for English competition questions; NYI Connect repeats this. The separate Study the Word resource uses NIV 1984, which is not the competition edition specified in Q2025. Local district confirmation remains pending. The 2026–27 schedule PDF and live district calendar also conflict on the November 14 host (Point Township vs Northside Community) and March 13 finals location (Brazil vs TBD). Current eligibility, time-zone application, registration and fees still require written district confirmation. A per-question independent reviewer sign-off is also outstanding. See the [complete schedule, source notes and confirmation status](quizzing.html#district-season), [leadership email and response tracker](docs/teen-bible-quizzing-leadership-confirmation-2026-27.md), and [question-by-question review register](docs/teen-bible-quizzing-review-register-2026-27.md).

### Offline / installable app (PWA)
On a phone, use your browser's "Add to Home Screen" / "Install" option to
keep the site like an app. After a first online visit, the main pages, the
quizzing study/practice material, and previously opened Bible chapters are
available offline. Facebook videos, external resources, and new Bible
chapters still need an internet connection — the site says so rather than
pretending otherwise.

## Privacy, consent, and what this site deliberately does not do

- **No online giving.** There is intentionally no donation button, payment
  form, or giving checkout anywhere on this website.
- **No accounts, tracking, or analytics.** Visitors are not profiled; quiz
  progress and prayer/testimony drafts never leave the visitor's device.
- **Approval gates.** Pastor welcome, events, sermons, photos, testimonies,
  and livestream links publish only after the required church approval,
  verification, and (for people, especially children) consent. Unapproved
  drafts are filtered out of the public content the site serves.
- **Copyright respected.** Devotional text, podcast audio, courses, official
  quiz materials, and Facebook videos stay on their publishers' platforms;
  this site links or embeds through official players instead of copying.
- **Honest labels.** Draft/unverified items are labeled as such or withheld;
  missing information is shown as unavailable, never invented.

## For church editors: updating content (Pages CMS)

Authorized editors update `content/site-content.json` through
[Pages CMS](https://app.pagescms.org/): sign in with a GitHub account that
has repository access, install/authorize the Pages CMS GitHub App for this
repository, and open **ATphobia22/Point-Township-Church**. Invite only
designated church administrators; GitHub repository permissions are the
access boundary.

Editor rules that keep the site trustworthy:
- Events appear only when `status` is `published` **and**
  `verified_by_church` is true. Reconfirm dates/times/locations first.
- Sermons and gallery photos appear only when `approved` is true — confirm
  recording permission, image rights, and participant/parental consent.
- The pastor welcome is attributed only when both approval flags are true and
  the current pastor has approved the exact words.
- Testimonies: enter **only** stories that already have written publication
  consent and church approval. The repository is public — never enter private
  prayer requests, pastoral-care notes, or unconsented stories.
- Facebook videos: use exact public permalinks; leave `metadata_verified`
  off until title/date are confirmed. A specific public Live video URL in
  `facebook_live_video_url` enables the embedded player.
- Saving in Pages CMS commits to GitHub; the deployment workflow validates
  and publishes automatically (below). If validation fails, the live site
  keeps serving the previous good version.

Church-owned photos go under `assets/church-gallery/` with accurate captions
and alt text. Approved sermon recordings can be prepared locally with
`scripts/prepare-church-media.sh` (FFmpeg) — see
[`docs/research-and-integrations.md`](docs/research-and-integrations.md).

## For maintainers: build, test, and deploy

Static site, no framework or package manager. Pages are hand-written
HTML/CSS/JavaScript; a Python script builds a read-only public SQLite
catalogue (`data/church.sqlite`) and a filtered public content file
(`content/site-content.public.json`) from the CMS source. GitHub Pages serves
only staged website files — never the whole repository.

Preview locally (build first so the database and public content exist):

```bash
python3 scripts/build_database.py
python3 -m http.server 8000
# open http://localhost:8000/
```

Quality gate (also runs in CI on every push/PR to `main`):

```bash
python3 scripts/build_database.py      # SQLite + filtered public content
python3 scripts/test_database.py       # approval/consent gates, page queries
node scripts/validate-site.mjs         # content, links, PWA, no-giving, privacy
node scripts/test_quizzing.mjs         # quiz selection/scoring/storage tests
bash -n scripts/prepare-church-media.sh
```

Deployment: `.github/workflows/deploy.yml` validates, stages only site files
into `_site`, and deploys to GitHub Pages on pushes to `main` (Settings →
Pages → Source: **GitHub Actions**). Pull requests run validation without
deploying. The generated database and public JSON are build artifacts and are
not committed.

Key documents:
- [`docs/audit-and-content-register.md`](docs/audit-and-content-register.md) —
  2026-12-19 audit findings, fixes, and verified-vs-awaiting-confirmation
  content register.
- [`docs/design-notes.md`](docs/design-notes.md) — all-ages UI research,
  sources, changes, and contrast verification.
- [`docs/implementation-roadmap.md`](docs/implementation-roadmap.md) — full
  redesign/delivery roadmap with honest implementation status.
- [`docs/teen-bible-quizzing-2026-27.md`](docs/teen-bible-quizzing-2026-27.md)
  — quizzing specification, official-source research and district schedule findings.
- [`docs/teen-bible-quizzing-leadership-confirmation-2026-27.md`](docs/teen-bible-quizzing-leadership-confirmation-2026-27.md)
  — ready-to-send leadership email and written-response tracker.
- [`docs/teen-bible-quizzing-review-register-2026-27.md`](docs/teen-bible-quizzing-review-register-2026-27.md)
  — per-question independent review ledger and sign-off gate.
- [`docs/research-and-integrations.md`](docs/research-and-integrations.md) —
  sources, doctrine references, Facebook/media/SQLite architecture.

## Honest limitations and awaiting-approval items

- Pastor welcome and the Christmas Eve service (Dec 24, 6:00 p.m., Beyond
  the Walls) were approved/verified by Anthony Tucker on December 19, 2026
  and are published. The six church-supplied Facebook videos were verified
  that day (titles/dates observed via Facebook; one duplicate link is held
  unpublished), five verified Live teachings form the sermon library, and
  the most recent verified Live replay is embedded as the Live video.
  Gallery and testimonies remain empty: publishing is approved, but the
  photos (with consent) and testimony texts (with consent) themselves must
  still be supplied — approval is not content, and none was invented.
- Quizzing: NYI/Foundry materials state the 2011 NIV while Study the Word
  has listed the 1984 NIV; district calendar Teen Quiz dates for 2026–27
  are noted on the quizzing page. Written Southwest Indiana District
  confirmation of edition, rules, and eligibility is still awaited, and
  quiz questions await a second-reviewer pass before any
  competition-aligned claim.
- The sanctuary welcome photo and the Bonebank Road exterior are published
  from church photos already on the live site. Gallery and testimony
  sections stay empty until additional consented photos and stories are
  supplied. PNG app icons and a vendored offline database library remain
  follow-ups (see the audit doc).
- GitHub Pages cannot publish this private repository on the current plan.
  Pushes are still validated in Actions. The public site is the Cloudflare
  deployment at the live URL above.
- Worship times, ministry schedules, and off-site gatherings should be
  reconfirmed with church leadership before being changed or announced.

## License

See [`LICENSE`](LICENSE). Church content, photographs, recordings, and
third-party resources remain the property of their respective owners.
