// Point Township Church — updates Worker.
// Read endpoints serve the site's public content with expired events removed.
// Content is read from the private GitHub repo via the GitHub API using the
// GITHUB_TOKEN secret, then filtered with the same public-approval rules as
// scripts/build_database.py's public_content() (the repo is private, so the
// old GitHub Pages public JSON no longer exists). The admin endpoint commits
// approved content changes back to GitHub. Secrets (ADMIN_TOKEN,
// GITHUB_TOKEN) are Worker secrets; without them the admin endpoint is off.
import { env } from "cloudflare:workers";

const REPO = "ATphobia22/Point-Township-Church";
const CONTENT_PATH = "content/site-content.json";
const ALLOWED_ORIGINS = new Set([
  "https://point-township-church.atphobia22.workers.dev",
  "https://atphobia22.github.io",
]);

type Json = Record<string, unknown>;

function cors(request?: Request): Record<string, string> {
  const origin = request?.headers.get("Origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin)
      ? origin
      : "https://point-township-church.atphobia22.workers.dev",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    Vary: "Origin",
  };
}

function json(
  body: unknown,
  status = 200,
  cacheSeconds = 0,
  request?: Request,
): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...(cacheSeconds
        ? { "Cache-Control": `public, max-age=${cacheSeconds}` }
        : { "Cache-Control": "no-store" }),
      ...cors(request),
    },
  });
}

export function upcomingEvents(content: Json, today: string): unknown[] {
  const events = Array.isArray(content.events) ? content.events : [];
  return events.filter((e) => {
    const date = (e as Json)?.date;
    return typeof date === "string" && date >= today;
  });
}

// --- Public-approval filtering, ported 1:1 from public_content() and its
// helpers in scripts/build_database.py. Only church-approved,
// publication-consented records are served; testimonies never are.
const ALLOWED_FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "fb.watch",
]);

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function truth(value: unknown): boolean {
  return value === true;
}

function listValue(data: Json, key: string): Json[] {
  const value = data[key] ?? [];
  if (!Array.isArray(value))
    throw new Error(`content.site-content.json: ${key} must be an array.`);
  if (value.some((item) => typeof item !== "object" || item === null || Array.isArray(item)))
    throw new Error(`content.site-content.json: every ${key} entry must be an object.`);
  return value as Json[];
}

function safeHttpsUrl(value: unknown): string {
  const candidate = text(value);
  if (!candidate) return "";
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return "";
  }
  if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password)
    return "";
  return candidate;
}

function safeSermonMediaUrl(value: unknown): string {
  const candidate = text(value);
  if (!candidate) return "";
  let parsed: URL | null = null;
  try {
    parsed = new URL(candidate);
  } catch {
    parsed = null;
  }
  if (parsed && parsed.protocol === "https:" && parsed.hostname && !parsed.username && !parsed.password)
    return candidate;
  // Repository-local sermon media path (no scheme/host/query/fragment).
  if (
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate) &&
    !candidate.startsWith("//") &&
    !candidate.includes("?") &&
    !candidate.includes("#") &&
    candidate.startsWith("assets/sermon-media/") &&
    !candidate.split("/").includes("..") &&
    /\.(mp4|webm|mp3|m4a|ogg|wav)$/i.test(candidate)
  )
    return candidate;
  return "";
}

function isFacebookVideoUrl(value: unknown): boolean {
  const candidate = safeHttpsUrl(value);
  if (!candidate) return false;
  const parsed = new URL(candidate);
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_FACEBOOK_HOSTS.has(host)) return false;
  const path = parsed.pathname.toLowerCase();
  if (host === "fb.watch") return path.replace(/^\/+|\/+$/g, "").length > 3;
  return (
    path.includes("/videos/") ||
    path.startsWith("/watch") ||
    path === "/video.php" ||
    path.startsWith("/reel/") ||
    path.startsWith("/share/v/") ||
    path.startsWith("/share/r/")
  );
}

export function filterPublicContent(data: Json): Json {
  const pastor = (
    typeof data.pastor_welcome === "object" && data.pastor_welcome !== null
      ? data.pastor_welcome
      : {}
  ) as Json;
  const pastorOk = truth(data.pastor_welcome_approved) && truth(pastor.approved);
  return {
    facebook_page_url: safeHttpsUrl(data.facebook_page_url),
    facebook_live_video_url: isFacebookVideoUrl(data.facebook_live_video_url)
      ? safeHttpsUrl(data.facebook_live_video_url)
      : "",
    current_pastor_name: text(data.current_pastor_name),
    current_pastor_title: text(data.current_pastor_title),
    pastor_welcome_approved: pastorOk,
    pastor_welcome: {
      title: pastorOk ? text(pastor.title) : "",
      body: pastorOk ? text(pastor.body) : "",
      portrait: pastorOk ? text(pastor.portrait) : "",
      approved: pastorOk,
    },
    events: listValue(data, "events").filter(
      (e) => e.status === "published" && truth(e.verified_by_church),
    ),
    sermons: listValue(data, "sermons").filter(
      (s) => truth(s.approved) && safeSermonMediaUrl(s.media_url),
    ),
    gallery: listValue(data, "gallery").filter((g) => truth(g.approved)),
    facebook_media: listValue(data, "facebook_media").filter(
      (m) => truth(m.approved) && truth(m.verified_by_church) && isFacebookVideoUrl(m.video_url),
    ),
    testimonies: [],
  };
}

async function publicContent(): Promise<Json> {
  if (!env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN secret not configured");
  const res = await github(`/repos/${REPO}/contents/${CONTENT_PATH}`);
  if (!res.ok) throw new Error(`GitHub content fetch failed: ${res.status}`);
  const file = (await res.json()) as { content: string };
  const raw = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(file.content.replace(/\n/g, "")), (c) => c.charCodeAt(0)),
    ),
  ) as Json;
  return filterPublicContent(raw);
}

function todayChicago(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
  }).format(new Date());
}

// Fields an admin update may change. Approval/consent switches inside the
// items are preserved as sent; read endpoints still filter unpublished
// items out (filterPublicContent), so nothing unapproved can go live here.
const UPDATABLE = new Set([
  "facebook_page_url",
  "facebook_live_video_url",
  "current_pastor_name",
  "current_pastor_title",
  "pastor_welcome",
  "events",
  "sermons",
  "gallery",
  "facebook_media",
  "testimonies",
]);

export function validatePatch(patch: Json): string | null {
  const keys = Object.keys(patch);
  if (!keys.length) return "empty patch";
  for (const key of keys) {
    if (!UPDATABLE.has(key)) return `field not updatable: ${key}`;
  }
  for (const key of ["facebook_page_url", "facebook_live_video_url"]) {
    const v = patch[key];
    if (v !== undefined && (typeof v !== "string" || !/^https:\/\//.test(v)))
      return `${key} must be an https URL`;
  }
  for (const key of ["events", "sermons", "gallery", "facebook_media", "testimonies"]) {
    if (patch[key] !== undefined && !Array.isArray(patch[key]))
      return `${key} must be an array`;
  }
  return null;
}

async function github(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "point-township-church-updates",
      ...(init.headers ?? {}),
    },
  });
}

async function adminUpdate(request: Request): Promise<Response> {
  if (!env.ADMIN_TOKEN || !env.GITHUB_TOKEN)
    return json(
      { ok: false, error: "admin updates not configured: set ADMIN_TOKEN and GITHUB_TOKEN secrets" },
      503,
    );
  if (request.headers.get("Authorization") !== `Bearer ${env.ADMIN_TOKEN}`)
    return json({ ok: false, error: "unauthorized" }, 401);

  let patch: Json;
  try {
    patch = (await request.json()) as Json;
  } catch {
    return json({ ok: false, error: "body must be JSON" }, 400);
  }
  const problem = validatePatch(patch);
  if (problem) return json({ ok: false, error: problem }, 400);

  const getRes = await github(`/repos/${REPO}/contents/${CONTENT_PATH}`);
  if (!getRes.ok)
    return json({ ok: false, error: `GitHub read failed: ${getRes.status}` }, 502);
  const file = (await getRes.json()) as { content: string; sha: string };
  const current = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(file.content.replace(/\n/g, "")), (c) => c.charCodeAt(0)),
    ),
  ) as Json;
  const next = { ...current, ...patch };
  const encoded = btoa(
    String.fromCharCode(
      ...new TextEncoder().encode(JSON.stringify(next, null, 2) + "\n"),
    ),
  );
  const putRes = await github(`/repos/${REPO}/contents/${CONTENT_PATH}`, {
    method: "PUT",
    body: JSON.stringify({
      message: `Update church content via updates Worker (${Object.keys(patch).join(", ")})`,
      content: encoded,
      sha: file.sha,
    }),
  });
  if (!putRes.ok)
    return json({ ok: false, error: `GitHub write failed: ${putRes.status}` }, 502);
  const result = (await putRes.json()) as { commit?: { sha?: string } };
  return json({
    ok: true,
    updated: Object.keys(patch),
    commit: result.commit?.sha ?? null,
    note: "Content committed to the repo; read endpoints serve it filtered, unapproved items stay unpublished.",
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: cors(request) });

    try {
      switch (url.pathname) {
        case "/":
        case "/health":
          return json({
            ok: true,
            service: "point-township-church-updates",
            endpoints: ["/api/content", "/api/events", "/api/live", "/api/sermons", "POST /api/admin/update"],
            adminConfigured: Boolean(env.ADMIN_TOKEN && env.GITHUB_TOKEN),
          }, 200, 0, request);
        case "/api/content": {
          const content = await publicContent();
          content.events = upcomingEvents(content, todayChicago());
          return json(content, 200, 300, request);
        }
        case "/api/events": {
          const content = await publicContent();
          return json({ events: upcomingEvents(content, todayChicago()) }, 200, 300, request);
        }
        case "/api/live": {
          const content = await publicContent();
          return json(
            {
              facebook_page_url: content.facebook_page_url ?? null,
              facebook_live_video_url: content.facebook_live_video_url ?? null,
            },
            200,
            300,
            request,
          );
        }
        case "/api/sermons": {
          const content = await publicContent();
          return json({ sermons: content.sermons ?? [] }, 200, 300, request);
        }
        case "/api/admin/update":
          if (request.method !== "POST")
            return json({ ok: false, error: "POST only" }, 405, 0, request);
          return adminUpdate(request);
        default:
          return json({ ok: false, error: "not found" }, 404, 0, request);
      }
    } catch (err) {
      return json({ ok: false, error: String(err) }, 502, 0, request);
    }
  },

  // Daily automation, exactly three jobs and nothing else:
  // 1. fetch the newest Facebook Live URL, 2. remove live URLs over 90 days
  // old, 3. remove events the day after their date.
  async scheduled(): Promise<void> {
    await runAutomation();
  },
} satisfies ExportedHandler;

const LIVE_MAX_AGE_DAYS = 90;

function daysOld(date: string, today: string): number {
  return Math.floor((Date.parse(today) - Date.parse(date)) / 86400000);
}

export function applyAutomation(
  content: Json,
  today: string,
  fetchedLiveUrl: string | null,
): { next: Json; changes: string[] } {
  const next: Json = { ...content };
  const changes: string[] = [];

  // Events: removed the day after their date.
  const events = Array.isArray(content.events) ? content.events : [];
  const keptEvents = events.filter(
    (e) => typeof (e as Json)?.date === "string" && ((e as Json).date as string) >= today,
  );
  if (keptEvents.length !== events.length) {
    next.events = keptEvents;
    changes.push(`removed ${events.length - keptEvents.length} past event(s)`);
  }

  // Live URLs: drop live_replay entries older than 90 days.
  const media = Array.isArray(content.facebook_media) ? content.facebook_media : [];
  const keptMedia = media.filter((m) => {
    const item = m as Json;
    if (item?.media_type !== "live_replay") return true;
    const published = item.published_at;
    return typeof published !== "string" || daysOld(published, today) <= LIVE_MAX_AGE_DAYS;
  });
  if (keptMedia.length !== media.length) {
    next.facebook_media = keptMedia;
    changes.push(`removed ${media.length - keptMedia.length} live URL(s) over 90 days old`);
  }

  // Live URL: freshly fetched wins; otherwise promote the newest approved
  // live replay still within 90 days; otherwise clear it.
  const newest = keptMedia
    .filter((m) => (m as Json)?.media_type === "live_replay" && (m as Json)?.approved)
    .sort((a, b) =>
      String((b as Json).published_at).localeCompare(String((a as Json).published_at)),
    )[0] as Json | undefined;
  const desired =
    fetchedLiveUrl ??
    (typeof newest?.video_url === "string"
      ? (newest.video_url as string).split("?")[0]
      : "");
  if (desired !== (content.facebook_live_video_url ?? "")) {
    next.facebook_live_video_url = desired;
    changes.push(desired ? "updated Facebook Live URL" : "cleared aged-out Facebook Live URL");
  }
  return { next, changes };
}

async function fetchNewestLiveUrl(): Promise<string | null> {
  // With a Page access token secret, ask the Graph API directly.
  if (env.FACEBOOK_PAGE_TOKEN) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/100090267905359/live_videos?fields=permalink_url,creation_time,status&limit=5&access_token=${env.FACEBOOK_PAGE_TOKEN}`,
      );
      if (res.ok) {
        const data = (await res.json()) as { data?: { permalink_url?: string }[] };
        const first = data.data?.[0]?.permalink_url;
        if (first) return first.startsWith("http") ? first : `https://www.facebook.com${first}`;
      }
    } catch { /* fall through */ }
  }
  // Without a token, try the public videos pages. Facebook usually serves a
  // login wall to unauthenticated fetchers; when nothing verifiable is
  // found, return null and the newest approved replay is promoted instead.
  for (const page of [
    "https://www.facebook.com/100090267905359/videos",
    "https://www.facebook.com/bryan.thompson.5055/videos",
  ]) {
    try {
      const res = await fetch(page, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) continue;
      const html = await res.text();
      const match = html.match(/\/videos\/(\d{10,})/);
      if (match) return `https://www.facebook.com/${page.split("/")[3]}/videos/${match[1]}/`;
    } catch { /* try next */ }
  }
  return null;
}

async function runAutomation(): Promise<void> {
  if (!env.GITHUB_TOKEN) {
    console.log("church-updates automation skipped: GITHUB_TOKEN not set");
    return;
  }
  const getRes = await github(`/repos/${REPO}/contents/${CONTENT_PATH}`);
  if (!getRes.ok) {
    console.log(`church-updates automation: GitHub read failed ${getRes.status}`);
    return;
  }
  const file = (await getRes.json()) as { content: string; sha: string };
  const current = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(file.content.replace(/\n/g, "")), (c) => c.charCodeAt(0)),
    ),
  ) as Json;
  const fetched = await fetchNewestLiveUrl();
  const { next, changes } = applyAutomation(current, todayChicago(), fetched);
  if (!changes.length) {
    console.log("church-updates automation: nothing to change");
    return;
  }
  const encoded = btoa(
    String.fromCharCode(...new TextEncoder().encode(JSON.stringify(next, null, 2) + "\n")),
  );
  const putRes = await github(`/repos/${REPO}/contents/${CONTENT_PATH}`, {
    method: "PUT",
    body: JSON.stringify({
      message: `Automated church content update: ${changes.join("; ")}`,
      content: encoded,
      sha: file.sha,
    }),
  });
  console.log(
    putRes.ok
      ? `church-updates automation committed: ${changes.join("; ")}`
      : `church-updates automation: GitHub write failed ${putRes.status}`,
  );
}
