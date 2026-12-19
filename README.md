# Point Township Church of the Nazarene

A responsive, accessible static website for Point Township Church of the Nazarene in Mount Vernon, Indiana.

## Preview locally

Open `index.html` in a browser. No package manager, build step, or third-party JavaScript runtime is required.

## Publish with GitHub Pages

The `.github/workflows/deploy.yml` workflow validates the HTML and deploys the repository root to GitHub Pages on every push to `main`.

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` or run **Actions → Deploy Point Township Church website**.

The published project-site URL will be:

https://atphobia22.github.io/Point-Township-Church/

## Content maintenance

- Review worship times, off-site locations, and seasonal programs with church leadership before announcing changes.
- Add church-owned photographs only after image rights and participant/parental consent are confirmed.
- Add approved sermon recordings, event details, and media links only when the church supplies verified destinations.
- The site does not collect personal information or process donations.
- The homepage, Bible reader, and prayer page display Mount Vernon local date and time (America/Chicago).
- `bible.html` provides a searchable King James Version reader with chapter navigation and copyable verses (requires an internet connection to load chapter text).
- `prayer.html` provides guided prayer and a local-only request composer. It does not store, transmit, or email prayer requests.
- The homepage links to the Southwest Indiana District profile, Nazarene belief statements, the user-supplied 2023 Manual resource, and NDI/NMI/NYI resources.
- The homepage links to the current Our Daily Bread devotional using the Mount Vernon local date. `media.html` links to the official Our Daily Bread Podcast directory, and `resources.html` provides a curated directory for Bible engagement, Discovery Series, Immerse, Center for Bible Engagement, and Artos Academy resources. Copyrighted devotional text, images, audio, and course content remain on the publisher’s platform; this site links out rather than re-hosting them.
- Facebook timeline and video links remain on the combined church page; a direct public Facebook Live player can be enabled by supplying a specific video URL in the CMS.

## Accessibility and performance

Semantic landmarks, skip navigation, keyboard-operable mobile navigation, responsive layouts, lazy-loaded secondary photography, reduced-motion support, descriptive links, and no required client-side framework.

Further research notes, source links, Nazarene doctrine summary, external integrations, and GitHub repository review are documented in [`docs/research-and-integrations.md`](docs/research-and-integrations.md).

## Verified public contact details

12611 Bonebank Road, Mount Vernon, IN 47620 · (812) 838-5182

## Church content management

The repository includes a Pages CMS configuration at `.pages.yml`. The editor writes the JSON content file `content/site-content.json`; the site reads it at runtime. To activate the editor:

1. Open https://app.pagescms.org/ and sign in with GitHub.
2. Install/authorize the Pages CMS GitHub App for this repository.
3. Open `ATphobia22/Point-Township-Church` and confirm that Website content appears, including events, sermons, gallery, pastor welcome, and Facebook Live settings.
4. Invite only designated church administrators. Use GitHub repository permissions as the access boundary.
5. Have church leadership review content before publishing. Pages CMS commits edits to GitHub; the Pages workflow deploys commits to the live site.

CMS content is stored under `content/`. A current pastor must approve any personal welcome before attribution. Event listings must be reconfirmed. Sermon recordings require publication permission. Do not publish identifiable children without the church's required consent and safeguarding approval.

## Church-owned photographs

Upload church-owned or explicitly licensed images under `assets/church-gallery/`. Replace no stock or third-party images with purported church photographs. Obtain participant/parental consent and add accurate captions and alt text.

## Facebook, Facebook Live, sermons, and photo publishing

The combined Point Township Church of the Nazarene / Beyond the Walls Ministries Facebook page is configured at https://www.facebook.com/profile.php?id=100090267905359. A specific public Facebook Live video URL can be entered in the CMS to activate the embedded player. Meta's embed player supports public Page videos and live videos: https://developers.facebook.com/docs/plugins/embedded-video-player/.

Approved sermon audio/video URLs and speaker/date metadata can be added through the CMS. Events appear publicly only when an authorized editor sets `status` to `published` and `verified_by_church` to `true`. Pastor welcome copy appears as an attributed message only when both approval flags are true. Gallery images appear only when `approved` is true; confirm rights and participant/parental consent first.

There is intentionally no online giving section, payment form, or giving checkout integration on this website.

## Known approval gates

This repository cannot independently approve a pastoral message, provide church-owned photography, verify participant consent, or validate the availability of a particular Facebook Live broadcast. Those require church leadership or account-owner input.


## Media archive, testimonies, SQLite, and offline support

- `resources.html` is a responsive, accessible resource directory linked from the homepage and Watch & Listen page. Its outbound links are maintained by Our Daily Bread Ministries and may change; no external content is scraped or re-hosted.\n- `media.html` contains the approved public Facebook video/reel archive, Our Daily Bread Podcast link, and sermon player. Fourteen public reels were identified from the exact church Page using its Page-owned feed; all are linked to canonical Facebook permalink URLs. They are labelled as reels, not represented as complete worship livestreams.
- The public archive uses Meta's Embedded Video Player pattern for public video posts. It does not download Facebook's temporary CDN video URLs or re-host copyrighted recordings.
- No confirmed full-length past Sunday worship livestream permalink was found through the public feed results. Use the Page's [Videos tab](https://www.facebook.com/profile.php?id=100090267905359&sk=videos) for recordings that remain available, or add an exact public video permalink in CMS once verified.
- Meta announced on February 19, 2025 that new Facebook Live broadcasts are retained for replay/download/share for 30 days. Older Live recordings may have been removed unless downloaded or transferred before expiration. See [Meta's storage policy](https://about.fb.com/news/2025/02/updating-our-facebook-live-video-storage-policy/).
- `testimonies.html` reads approved public stories from the filtered `public_testimonies` SQLite view. Its share form is deliberately local-only: it copies a visitor's draft for them to share privately; it does not submit, email, or store their story.
- `db/schema.sql` defines the SQLite schema. Run `python scripts/build_database.py` to build `data/church.sqlite` from `content/site-content.json`. CI builds the public database on each deployment and checks integrity and approval/consent gates.
- GitHub Pages is static hosting. The SQLite file is a generated, read-only public catalogue, not a writable application database. Do not put private prayer requests, unapproved testimony drafts, pastoral care notes, or confidential information in `content/site-content.json`; repository content is publicly readable. Only enter testimonies that already have publication consent and church approval.
- `scripts/prepare-church-media.sh` uses locally installed FFmpeg/ffprobe to transcode church-owned video/audio, create a fast-start MP4 or AAC/M4A and poster, and write technical metadata. Example: `bash scripts/prepare-church-media.sh /path/to/approved-recording.mp4`. It never uploads or publishes media automatically.
- The installable PWA includes an offline page shell, the church database, and on-demand caching for King James Bible chapters already opened while online. First-time online access is still required for uncached Bible chapters and remote embeds.

## Maintainer's local quality gate

```bash
python scripts/build_database.py
python scripts/test_database.py
node scripts/validate-site.mjs
bash -n scripts/prepare-church-media.sh
```

The GitHub Actions workflow runs the database builder, database unit tests, site-content validator, inline JavaScript syntax checks, and Pages deployment on pushes to `main`.
