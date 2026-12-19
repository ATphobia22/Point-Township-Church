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
- Replace the Unsplash photography with church-owned photographs when available.
- Add approved sermon recordings, event details, giving links, and social profiles only when the church supplies verified destinations.
- The site does not collect personal information or process donations.

## Accessibility and performance

Semantic landmarks, skip navigation, keyboard-operable mobile navigation, responsive layouts, lazy-loaded secondary photography, reduced-motion support, descriptive links, and no required client-side framework.

## Verified public contact details

12611 Bonebank Road, Mount Vernon, IN 47620 · (812) 838-5182

## Church content management

The repository includes a Pages CMS configuration at `.pages.yml`. To activate the editor:

1. Open https://app.pagescms.org/ and sign in with GitHub.
2. Install/authorize the Pages CMS GitHub App for this repository.
3. Open `ATphobia22/Point-Township-Church` and confirm that Events, Sermons, Pastor welcome, and Church integrations appear.
4. Invite only designated church administrators. Use GitHub repository permissions as the access boundary.
5. Have church leadership review content before publishing. Pages CMS commits edits to GitHub; the Pages workflow deploys commits to the live site.

CMS content is stored under `content/`. A current pastor must approve any personal welcome before attribution. Event listings must be reconfirmed. Sermon recordings require publication permission. Do not publish identifiable children without the church's required consent and safeguarding approval.

## Church-owned photographs

Upload church-owned or explicitly licensed images under `assets/church-gallery/`. Replace no stock or third-party images with purported church photographs. Obtain participant/parental consent and add accurate captions and alt text.

## Facebook Live, sermons, and giving integrations

The site includes information sections for Facebook Live, sermons, and giving, but live integrations are not activated until the church supplies:
- The official Facebook Page URL and a public Facebook Live video/post URL. Meta's embed player supports public Page videos and live videos: https://developers.facebook.com/docs/plugins/embedded-video-player/
- Approved sermon audio/video URLs and speaker/date metadata.
- The church's verified online giving checkout URL and provider name, supplied by the authorized treasurer. Never enter card/bank details into this static site.

## Known approval gates

This repository cannot independently verify the current pastor appointment, approve a pastoral message, provide church-owned photography, authenticate the church's Facebook Page, or authorize a payment destination. Those require church leadership or account-owner input.
