# Point Township Church — updates Worker

Live: https://point-township-church-updates.atphobia22.workers.dev

## Read endpoints (public, CORS for the church site)
- `GET /health` — status and whether admin updates are configured
- `GET /api/content` — public site content with expired events removed
- `GET /api/events` — upcoming events only
- `GET /api/live` — Facebook page and latest Live replay URLs
- `GET /api/sermons` — published sermon library

## Admin updates
`POST /api/admin/update` with `Authorization: Bearer <ADMIN_TOKEN>` and a JSON
patch of updatable fields (`events`, `sermons`, `gallery`, `facebook_media`,
`testimonies`, `pastor_welcome`, `facebook_page_url`,
`facebook_live_video_url`, `current_pastor_name`, `current_pastor_title`).
The Worker commits the patch to `content/site-content.json` on `main`.
Read endpoints fetch that file via the GitHub API (the repo is private) and
apply the same public-approval filtering as `scripts/build_database.py`, so
anything whose approval/consent switches are off cannot go live through the
Worker. There is no giving field by design.

## Secrets (maintainer step, never commit or paste in chat)
```
npx wrangler secret put ADMIN_TOKEN --name point-township-church-updates
npx wrangler secret put GITHUB_TOKEN --name point-township-church-updates
```
`GITHUB_TOKEN` should be a fine-grained PAT scoped to this repository only,
with Contents read/write. `ADMIN_TOKEN` is any long random string the church
editor keeps private. Until both are set, the admin endpoint returns 503.

## Develop / deploy
```
npm install
npm test
cf deploy
```
## Automation (daily cron, 13:00 UTC — three jobs only)
1. Fetch the newest Facebook Live URL and set it as the site's Live link.
   With a `FACEBOOK_PAGE_TOKEN` secret it queries the Graph API; without one
   it tries the public videos pages and otherwise promotes the newest
   approved live replay already in the content.
2. Remove live-replay URLs more than 90 days old (and clear the Live link
   if nothing within 90 days remains). Reels are not live URLs and stay.
3. Remove each event the day after its date.
Changes commit to `content/site-content.json`. Nothing
else is edited automatically.
