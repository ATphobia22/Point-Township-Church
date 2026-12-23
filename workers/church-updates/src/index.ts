// Point Township Church — updates Worker.
// Read endpoints serve the site's public content with expired events removed.
// The admin endpoint commits approved content changes to GitHub, which
// redeploys the GitHub Pages site. Secrets (ADMIN_TOKEN, GITHUB_TOKEN) are
// set with `wrangler secret put`; without them the admin endpoint is off.
import { env } from "cloudflare:workers";

const PUBLIC_JSON =
  "https://atphobia22.github.io/Point-Township-Church/content/site-content.public.json";
const REPO = "ATphobia22/Point-Township-Church";
const CONTENT_PATH = "content/site-content.json";
const ALLOWED_ORIGIN = "https://atphobia22.github.io";

type Json = Record<string, unknown>;

function cors(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
  };
}

function json(body: unknown, status = 200, cacheSeconds = 0): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...(cacheSeconds
        ? { "Cache-Control": `public, max-age=${cacheSeconds}` }
        : { "Cache-Control": "no-store" }),
      ...cors(),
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

async function publicContent(): Promise<Json> {
  const res = await fetch(PUBLIC_JSON, {
    headers: { "User-Agent": "point-township-church-updates" },
  });
  if (!res.ok) throw new Error(`public content fetch failed: ${res.status}`);
  return (await res.json()) as Json;
}

function todayChicago(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
  }).format(new Date());
}

// Fields an admin update may change. Approval/consent switches inside the
// items are preserved as sent; the site's build still filters unpublished
// items out of the public JSON, so nothing unapproved can go live here.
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
    note: "GitHub Pages redeploys automatically; unapproved items stay unpublished.",
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: cors() });

    try {
      switch (url.pathname) {
        case "/":
        case "/health":
          return json({
            ok: true,
            service: "point-township-church-updates",
            endpoints: ["/api/content", "/api/events", "/api/live", "/api/sermons", "POST /api/admin/update"],
            adminConfigured: Boolean(env.ADMIN_TOKEN && env.GITHUB_TOKEN),
          });
        case "/api/content": {
          const content = await publicContent();
          content.events = upcomingEvents(content, todayChicago());
          return json(content, 200, 300);
        }
        case "/api/events": {
          const content = await publicContent();
          return json({ events: upcomingEvents(content, todayChicago()) }, 200, 300);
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
          );
        }
        case "/api/sermons": {
          const content = await publicContent();
          return json({ sermons: content.sermons ?? [] }, 200, 300);
        }
        case "/api/admin/update":
          if (request.method !== "POST")
            return json({ ok: false, error: "POST only" }, 405);
          return adminUpdate(request);
        default:
          return json({ ok: false, error: "not found" }, 404);
      }
    } catch (err) {
      return json({ ok: false, error: String(err) }, 502);
    }
  },

  // Daily housekeeping: log whether the public content is reachable and how
  // many events remain upcoming. Never edits content on its own.
  async scheduled(): Promise<void> {
    const content = await publicContent();
    console.log(
      `church-updates check: ${upcomingEvents(content, todayChicago()).length} upcoming event(s), live URL ${content.facebook_live_video_url ? "set" : "unset"}`,
    );
  },
} satisfies ExportedHandler;
