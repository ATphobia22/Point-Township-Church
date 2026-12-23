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
The Worker commits the patch to `content/site-content.json` on `main`;
GitHub Pages redeploys automatically. The site build still filters out
anything whose approval/consent switches are off, so unapproved content
cannot go live through the Worker. There is no giving field by design.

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
A daily cron (13:00 UTC) checks that public content is reachable and logs
the upcoming-event count; it never edits content on its own.
