# Research and integration notes

Research date: 2026-12-19

This document records the public sources reviewed and the implementation decisions for Point Township Church of the Nazarene. It distinguishes denominational teaching from local church information and third-party software examples.

## Local church and district facts

Primary profile:
- Southwest Indiana District, Point Township: https://www.swidnazarene.org/point-township
- Published district details reviewed: Lead Pastor Rev. Bryan Thompson (Ashley); 12611 Bonebank Road, Mount Vernon, IN 47620; (812) 838-5182.
- The district lists Point Township within its Evansville mission area and identifies Beyond the Walls as a parent-affiliated congregation.
- Local worship schedule and ministry details on this site are based on church-provided material and should be reconfirmed by church leadership before publication or schedule changes.

## Nazarene doctrine, identity, and ministry method

Official denominational references:
- What We Believe: https://nazarene.org/what-we-believe/
- Wesleyan Tradition: https://nazarene.org/wesleyan-tradition/
- Articles of Faith: https://nazarene.org/resources/articles-of-faith/
- 2023 Manual resource supplied for this project: https://resources.nazarene.org/index.php/s/KGiJra8WZQjjZwb?dir=/&editing=false&openfile=true
- Direct Manual PDF: https://resources.nazarene.org/index.php/s/KGiJra8WZQjjZwb/download/2023%20Manual.pdf
- Southwest Indiana District overview: https://www.swidnazarene.org/what-is-a-nazarene

The public site summarizes the denominational mission as making Christlike disciples in the nations and describes Nazarene identity through three core values: Christian, holiness, and missional. It explains the Wesleyan-Holiness understanding of holiness as Christlikeness and presents the denomination's brief Statement of Beliefs. The homepage also includes an expandable, original-language overview of all 16 official Articles of Faith: the Triune God, Jesus Christ, the Holy Spirit, Scripture, sin, atonement, prevenient grace, repentance, justification/regeneration/adoption, entire sanctification, the Church, baptism, the Lord's Supper, divine healing, Christ's return, and resurrection/judgment/destiny.

The methodology summary is based on the official denominational description of corporate worship, evangelism, compassionate ministry, Christian nurture/discipleship, and education for Christian service. The website does not present this summary as a local Point Township policy or replace the official Articles of Faith or Manual.

District ministry references:
- NDI / discipleship: https://www.swidnazarene.org/ndi
- The Discipleship Place: https://discipleshipplace.org/
- NMI / missions: https://www.swidnazarene.org/nimi
- NYI / youth: https://www.swidnazarene.org/nyi

The local NDI, NMI, and NYI links provide visitors with district-specific material. They are navigation links, not a claim that any specific local group is currently meeting on a new schedule.

## Bible reader

Implemented in `bible.html`:
- King James Version with 66-book and chapter navigation.
- Previous/next chapter controls, search within the displayed chapter, and copy-verse buttons.
- Chapter data is retrieved from GetBible's KJV endpoint: https://api.getbible.net/v2/kjv/{book_number}/{chapter_number}.json
- The reader renders external text with DOM `textContent`, validates the response shape, caches loaded chapters for the current page session, and provides a Bible Gateway fallback link.
- A network connection is required to load a chapter from the API. This is not an offline Bible bundle.

The site identifies the KJV as public domain in the United States. The external GetBible service is a data provider and is not represented as an official Church of the Nazarene product.

## Prayer page and privacy

Implemented in `prayer.html`:
- Guided prayer prompts using Adoration, Confession, Thanksgiving, Supplication, and Listening as a practical devotional structure.
- Prayer themes for neighbours, families and children, Beyond the Walls, church leaders, and the wider world.
- A request composer with a copy-to-clipboard action.
- The request text is not submitted to a server, stored in a database, or emailed. Visitors choose whether to share it by calling the church or using its public Facebook page.
- Users are advised not to send highly sensitive information through public social platforms and to call the church for a private conversation.

A moderated prayer inbox or prayer wall would require an authorized church workflow, privacy policy, access controls, retention decisions, moderation ownership, and appropriate secure hosting. It has deliberately not been simulated with a static form.

## Our Daily Bread

The homepage uses Our Daily Bread's US date-based devotional URL:
- Today's article pattern: https://odb.org/US/YYYY/MM/DD
- Official formats information: https://www.odbm.org/en-GB/ministry-help-centre/general-questions/daily-devotional-formats
- Rights and permissions: https://ourdailybread.org/rights-and-permissions/

The site generates the current date in the church's America/Chicago time zone and links directly to the publisher's devotional article. It does not scrape, reproduce, or re-host copyrighted devotional text, audio, or images. The external formats link explains the publisher's web, email, podcast, app, and print options.
The integration is deliberately link-based rather than API-dependent:
- `resources.html` is the local curated resource directory, linked from the homepage and primary navigation.
- `media.html` links to the official Our Daily Bread Podcast directory at https://www.odbm.org/en/podcasts. The publisher's directory exposes its current episodes and listening options; this site does not hotlink an undocumented RSS endpoint or re-host audio.
- The resource directory links to ODBM's official Bible Engagement collection, Discovery Series, Immerse: The Reading Bible, Center for Bible Engagement resource library, Artos Academy, and church/ministry resource hub.
- `scripts/build_database.py` seeds the corresponding publisher links into the public `resource_links` SQLite catalogue so the static resource inventory remains available to future church tooling.
- The daily link on the homepage uses the US date-based article route with `America/Chicago` date parts. The resource directory's daily devotion link opens the publisher's current devotional hub.

ODBM's public church resources page describes these as Bible engagement and church-ministry resources, including devotional booklets, Immerse, the Center for Bible Engagement, Discovery Series, and Artos Academy. See https://www.odbm.org/en/church/bible-engagement and https://www.odbm.org/en/church.

No devotional content, audio, images, or course materials are copied into this repository. The site links out to the publisher's platforms; any future reproduction, embedding, or distribution requires a separate rights review and written permission where applicable.

## GitHub repository research

Research covered GitHub's `church-of-the-nazarene` topic and direct public search for church website source repositories. The topic page reported nine matching public repositories when reviewed:
- https://github.com/pghnaz/pghnaz.org — Pittsburgh District Church of the Nazarene website; MIT-licensed Eleventy/static-site project.
- https://github.com/pghnaz/caimhoff — Eleventy theme used by the Pittsburgh District site.
- https://github.com/loopnaz/loopnaz.org — Church of the Nazarene in the Loop; static Eleventy site; MIT license.
- https://github.com/pghnaz/nyi.pghnaz.org — Pittsburgh District NYI site.
- https://github.com/pghnaz/nmi.pghnaz.org — Pittsburgh District NMI site.
- https://github.com/pghnaz/pdlc.pghnaz.org — Pittsburgh District Learning Center site.
- https://github.com/pghnaz/sdmi.pghnaz.org — Pittsburgh District Sunday School and Discipleship Ministries International site.
- https://github.com/pghnaz/mcnc.pghnaz.org — Mt. Chestnut Nazarene Center site.
- https://github.com/pghnaz/branding — Pittsburgh District branding assets.

Additional Nazarene-specific repositories discovered by searching repo descriptions and README content:
- https://github.com/F-Wihogora/Nazaren-church — Next.js / MongoDB Nazarene church website concept with sermons, events, prayer requests, ministry administration, and visitor registration. Its README describes the project as all rights reserved; no source code was copied.
- https://github.com/nazatech/site — Gatsby site for Igreja do Nazareno Central de Barueri, Brazil; no license was verified in the research result, so no source code was copied.

Broader church-site projects reviewed for feature patterns:
- https://github.com/t-rhex/OpenSourceChurchTemplate — MIT-licensed responsive church template; watch page, live stream, sermon archive/playlists, event calendar, volunteer opportunities.
- https://github.com/ChurchApps/B1App — MIT-licensed public-facing church app/site builder with streaming and church-service integrations.
- https://github.com/AwadeDimitri/church-app — MIT-licensed offline-first church PWA concept with Bible, prayer, sermons, events, and daily verse features.
- https://github.com/leveo/church4christ — GPL-3.0 church CMS/management concept with private prayer care, sermons, events, roles, and multilingual public pages. Only product concepts were considered; no GPL source code was copied.
- https://github.com/dwahrens/church-pwa-website — church PWA/management concept featuring livestream, sermons, devotionals, events, and prayer requests.
- https://github.com/geginj20/heavenly-kingdom-network — MIT-licensed Bible, prayer wall, sermon, and events concept.

These are discovery results rather than an assertion that every public GitHub repository was located. A repository's presence in search results does not mean its code is maintained, secure, or suitable for deployment. Code reuse requires checking each repository's current license, dependencies, security posture, and fit before copying any implementation.

## Ideas adopted for Point Township

- Dedicated Bible reading page with book/chapter navigation.
- Prayer page with a clear privacy boundary and non-transmitting prayer request composer.
- Distinct faith, district-resource, discipleship, mission, and youth sections.
- Facebook timeline and direct video-tab access for live/recent broadcast discovery.
- CMS-gated events, sermons, pastoral message, and photo publishing already present in the site.
- Church-local date/time clock, with timezone explicitly set to America/Chicago.
- Links to the Our Daily Bread publisher's date-based daily devotional and official formats guidance.

## Integrations intentionally kept external or awaiting approval

- Facebook Live: the page timeline/videos tab is linked and embedded. A dedicated embedded player requires a specific public video URL supplied through CMS; a Page timeline alone does not guarantee that Facebook exposes the current live video as a standalone video embed.
- Our Daily Bread: external link only because the devotional text and media are copyrighted and its publisher provides a permission process for reuse.
- Prayer request processing: no backend endpoint, email account, moderator rota, or secure private storage was supplied, so the page does not claim to deliver prayer submissions.
- Pastoral welcome, sermons, events, and gallery: continue to require church approval and verified source material in CMS before appearing publicly.
- No online giving, payment form, giving URL, or donation integration is present.

## Design and license boundary

The current site remains a static, low-dependency GitHub Pages website. Repository research informed feature selection and content organization only. No third-party church website source code, proprietary content, photos, sermons, devotional material, or brand assets were copied into this repository.


## Facebook Page media discovery and archive

Research was performed against the exact Page supplied by the church:
- Page: https://www.facebook.com/profile.php?id=100090267905359
- Official Page identity returned by the public provider: Point Township Church of the Nazarene / Beyond the Walls Ministries; Page ID 100090267905359.
- Public reel feed provider: ScrapeCreators Facebook profile reels (via the Alexandria provider catalogue). The first two pages returned 20 reel items; the canonical reel links and dates were checked against the expected Page author ID before adding the 14 selected clips to `content/site-content.json`.
- Media page: `media.html`; SQLite table/view: `facebook_media` / `public_facebook_media`.
- Only canonical public permalinks such as `https://www.facebook.com/reel/{id}` are stored. Temporary signed `fbcdn.net` MP4 delivery URLs are intentionally not stored because they expire and bypass Meta's own player.
- Meta's official Embedded Video Player docs state that public video posts by a Page or person can be embedded; the site uses the player pattern rather than Graph API `embed_html`: https://developers.facebook.com/docs/plugins/embedded-video-player/
- Meta's Live storage policy announced February 19, 2025 describes 30-day retention for new Live videos: https://about.fb.com/news/2025/02/updating-our-facebook-live-video-storage-policy/

### Identified public reels included

| Reel title | Original post date | Canonical Page URL |
|---|---|---|
| Church Reel · December 6, 2026 | 2026-12-06 | https://www.facebook.com/reel/1715032780212882 |
| Fall Party Announcement | 2024-11-19 | https://www.facebook.com/reel/1066712591763988 |
| Come Let Us Worship | 2023-12-10 | https://www.facebook.com/reel/321139770740301 |
| Trust Jesus | 2023-10-11 | https://www.facebook.com/reel/6631583356964659 |
| How Will You Choose? | 2023-05-10 | https://www.facebook.com/reel/1032927751021764 |
| Good Friday Service & Celebrate Jesus Play | 2023-03-31 | https://www.facebook.com/reel/1160450707910595 |
| Run For Jesus | 2023-03-17 | https://www.facebook.com/reel/595537899286540 |
| Jesus Is The Messiah | 2023-03-17 | https://www.facebook.com/reel/967504564614479 |
| Surrender | 2023-03-17 | https://www.facebook.com/reel/6195177807194911 |
| Tell Somebody | 2023-03-17 | https://www.facebook.com/reel/710143784179617 |
| Wonderful Name | 2023-03-17 | https://www.facebook.com/reel/731581315222791 |
| Prayer Initiative | 2023-03-17 | https://www.facebook.com/reel/3470762893250433 |
| Rainbow | 2023-03-17 | https://www.facebook.com/reel/810490760490933 |
| A Life of Prayer | 2023-02-16 | https://www.facebook.com/reel/736654391171752 |

These are Page-authored reels and short-form clips. They are not represented as 14 complete Sunday service livestream replays. The public provider did not supply a verified full-length historical worship livestream URL. The public video permalink archive is extensible through Pages CMS when a specific stream is located and confirmed.

Reels that appeared to feature named children or a baptism were not added from the text metadata alone because the church's current participant/parental media consent could not be verified from the feed response. The archive uses no Facebook CDN hotlinks, and it does not download or rehost Facebook media.

## SQLite architecture and hosting boundary

- Schema: `db/schema.sql`.
- Source of truth: `content/site-content.json`.
- Builder: `scripts/build_database.py`, stdlib SQLite, temporary DB generation, integrity check, atomic replace.
- Output: `data/church.sqlite`, built in the Pages workflow before artifact upload.
- Public views: `public_facebook_media` only includes media with both approval flags true; `public_testimonies` only includes records with approval and publication consent true.
- CI fixtures exercise event verification, sermon approval, canonical Facebook video URL validation, publication consent, and SQLite integrity.
- GitHub Pages is static. The published DB is public and read-only; there is no shared web write endpoint. Visitor forms for prayer/testimony are client-local copy helpers only.
- Never store a visitor's unapproved testimony, private prayer, pastoral notes, or confidential personal information in the public CMS JSON file. The JSON file is public repository content. Church staff must receive submissions through a private, church-approved channel and only add publication-ready, consented, leadership-approved stories to the public content file.
- A secure direct-submission workflow would require an authenticated server-side endpoint, access control, moderation ownership, a retention policy, and private database access; none is provisioned by GitHub Pages alone.

## Local sermon media pipeline

`scripts/prepare-church-media.sh` uses the locally installed FFmpeg/ffprobe toolchain to normalize church-owned recordings into:
- MP4 H.264/AAC with `+faststart`, or M4A/AAC for audio-only files.
- A JPEG poster for video.
- A full FFprobe JSON sidecar containing stream/format metadata.

Output is under `assets/sermon-media/`; the script prints the relative CMS `media_url`. Media must be uploaded/committed by an authorized maintainer, and then entered in Pages CMS with sermon approval metadata. There is no automated download from Facebook or auto-publication.

## Owned/forked repository inspection

These user-owned forks were inspected as applicable:
- https://github.com/ATphobia22/agent-skills — fork of addyosmani/agent-skills (MIT). Its spec/plan/build/test/review/ship lifecycle informed the quality-gate sequencing.
- https://github.com/ATphobia22/FFmpeg — fork of FFmpeg/FFmpeg. Its upstream FFmpeg toolchain informed the local media preparation workflow; no FFmpeg source was copied or bundled.
- https://github.com/ATphobia22/FFmpeg.AutoGen — .NET FFmpeg bindings fork (MIT); not used because the church site is static HTML/JavaScript.
- https://github.com/ATphobia22/ai-ready-website — Firecrawl/Next.js audit tool fork requiring API credentials and separate server runtime; not integrated into GitHub Pages.
- https://github.com/ATphobia22/3dvideo — 3D Gaussian-splatting project fork; unrelated to the church website runtime.

No code was copied from these forks; existing project/README workflows informed engineering choices. The current public site remains framework-free and static, with the Python SQLite builder and FFmpeg helper used only by maintainers/CI.
