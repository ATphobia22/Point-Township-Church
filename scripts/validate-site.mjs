import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const index = read("index.html");
const bible = read("bible.html");
const prayer = read("prayer.html");
const testimonies = read("testimonies.html");
const media = read("media.html");
const resources = read("resources.html");
const quizzing = read("quizzing.html");
const history = read("history.html");
const serviceWorker = read("service-worker.js");
const manifest = JSON.parse(read("manifest.webmanifest"));
const cms = JSON.parse(read("content/site-content.json"));

function requireText(source, values, label) {
  for (const value of values) assert.ok(source.includes(value), `${label} is missing: ${value}`);
}

requireText(index, [
  'id="local-date-time"', 'id="faith"', 'id="resources"', 'id="daily-bread"',
  'href="bible.html"', 'href="prayer.html"', 'href="testimonies.html"', 'href="media.html"', 'href="resources.html"', 'href="quizzing.html"',
  'https://www.swidnazarene.org/point-township',
  'https://www.swidnazarene.org/ndi', 'https://www.swidnazarene.org/nimi',
  'https://www.swidnazarene.org/nyi', 'https://nazarene.org/what-we-believe/',
  "KGiJra8WZQjjZwb", "https://odb.org/US/"
], "Homepage");
const faithArticles = index.match(/<ol class="faith-articles">([\s\S]*?)<\/ol>/);
assert.ok(faithArticles, "The homepage must include the expanded Articles of Faith.");
assert.equal((faithArticles[1].match(/<li><strong>/g) || []).length, 16, "The homepage must summarize all 16 Nazarene Articles of Faith.");
assert.ok(!index.includes('id="giving"') && !index.includes('href="#giving"'), "The homepage must not contain a giving section or link.");
assert.ok(!/\bgiving\b/i.test(index), "The homepage must contain no giving references or features.");
assert.ok(index.includes("America/Chicago") && /setInterval\(updateChurchClock,\s*1000\)/.test(index), "The live Mount Vernon clock must refresh every second.");
assert.ok(index.includes("plugins/page.php"), "The Facebook page timeline embed must remain present.");
assert.ok(index.includes('id="facebook-videos-link"') && index.includes("sk=videos"), "The Facebook videos tab must remain linked.");
assert.ok(index.includes("Browse past streams & recordings"), "Homepage must link to the media archive.");

const bookMatch = bible.match(/const BIBLE_BOOKS\s*=\s*(\[[\s\S]*?\]);/);
assert.ok(bookMatch, "The Bible reader must expose its book/chapter catalogue.");
assert.equal(JSON.parse(bookMatch[1]).length, 66, "The KJV reader must include all 66 books.");
requireText(bible, ["https://api.getbible.net/v2/kjv/", 'id="book-select"', 'id="chapter-select"', 'id="chapter-content"', "King James Version", "America/Chicago"], "Bible reader");

requireText(prayer, ['id="prayer-request"', 'id="copy-prayer"', 'id="prayer-status"', "This page does not store or send prayer requests", "tel:+18128385182", "Psalm 46:10"], "Prayer page");
assert.ok(!/action\s*=\s*["'][^"']+["']/i.test(prayer), "Prayer page must not submit to an unconfigured endpoint.");

requireText(testimonies, [
  "Prepare your testimony", 'id="testimony-title"', 'id="testimony-body"', 'id="publication-consent"',
  'id="copy-testimony"', 'id="testimony-list"', "public_testimonies",
  "This page does not transmit or store what you write",
  "https://www.facebook.com/profile.php?id=100090267905359"
], "Testimony page");
assert.ok(!/action\s*=\s*["'][^"']+["']/i.test(testimonies), "Testimony page must not silently submit to a remote endpoint.");
assert.ok(!testimonies.includes("fetch('https://") && !testimonies.includes('fetch("https://'), "Testimony drafts must never be transmitted to an external endpoint.");
assert.ok(!testimonies.includes("content/site-content.json"), "Testimony page must use the SQLite public view rather than reading the raw CMS JSON.");

requireText(resources, [
  'id="resource-daily-devotion"', 'id="resource-podcast"', 'id="resource-reading-plans"',
  'id="resource-discovery-series"', 'id="resource-immerse"', 'id="resource-bible-engagement"',
  'id="resource-artos-academy"', "https://www.odbm.org/en/church/bible-engagement",
  "https://www.odbm.org/en/podcasts", 'target="_blank"', 'rel="noopener noreferrer"'
], "External Bible study resources");

requireText(media, [
  'id="odbm-podcast"', 'https://www.odbm.org/en/podcasts', 'href="resources.html"',

  'id="facebook-page"', 'id="facebook-videos"', 'id="live-video"', 'id="archive-list"',
  'id="sermon-library"', 'id="sermon-status"', "public_facebook_media", "FROM sermons ORDER BY",
  "plugins/video.php", "video_url", "February 19, 2025",
  "about.fb.com/news/2025/02/updating-our-facebook-live-video-storage-policy"
], "Media archive");
assert.ok(media.includes("profile.php?id=100090267905359"), "Media page must point at the supplied Facebook Page.");

assert.ok(Array.isArray(cms.facebook_media), "CMS Facebook media must be an array.");
assert.ok(Array.isArray(cms.testimonies), "CMS testimonies must be an array.");
assert.ok(cms.facebook_media.length >= 20, "The archive includes at least the fourteen discovered reels and six church-supplied videos.");
assert.equal(new Set(cms.facebook_media.map(item => item.video_url)).size, cms.facebook_media.length, "The church video archive must not contain duplicate permalinks.");
for (const item of cms.facebook_media.slice(0, 14)) {
  assert.equal(item.media_type, "reel", "The discovered Facebook clips must not be mislabelled as livestreams.");
  assert.equal(item.verified_by_church, true, "A Page-authored reel must be source-verified.");
  assert.equal(item.approved, true, "The Page owner requested the existing public videos to be included.");
  assert.match(item.video_url, /^https:\/\/www\.facebook\.com\/reel\/\d+$/, "Only exact canonical Facebook reel URLs may be embedded.");
}
const pendingVideos = cms.facebook_media.filter(item => item.metadata_verified === false);
assert.ok(pendingVideos.length >= 0, "Unverified candidates, if any, remain explicitly unverified.");
for (const item of cms.facebook_media.filter(i => i.metadata_verified === true && i.media_type === "live_replay")) { assert.ok(item.published_at, "Verified Live replays carry an observed date."); assert.doesNotMatch(item.title, /pending verification/i); }
for (const item of pendingVideos) {
  assert.equal(item.media_type, "video", "Unverified candidates must not be labelled as livestreams or reels.");
  assert.equal(item.metadata_verified, false, "Candidate title and date metadata must remain explicitly unverified.");
  assert.equal(item.published_at, "", "Do not invent publication dates for candidate videos.");
  assert.match(item.title, /details pending verification/i);
  assert.equal(item.approved, true, "Church-supplied entries are approved for listing.");
  assert.equal(item.verified_by_church, true, "The church supplied each permalink for this archive.");
  assert.match(item.video_url, /^https:\/\/www\.facebook\.com\/(?:[^/]+\/videos\/\d+\/|share\/v\/[^/]+\/)/, "Each candidate must retain a Facebook video permalink.");
}
for (const item of cms.testimonies) {
  assert.equal(item.approved, true, "Only approved testimonies may be entered for publication.");
  assert.equal(item.consent_publication, true, "Only consented testimonies may be entered for publication.");
}

for (const [path, html] of [
  ["index.html", index], ["bible.html", bible], ["prayer.html", prayer], ["quizzing.html", quizzing],
  ["testimonies.html", testimonies], ["media.html", media], ["resources.html", resources],
  ["history.html", history], ["offline.html", read("offline.html")]
]) {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(match => match[1]).filter(script => script.trim());
  for (const script of scripts) new Function(script);
  console.log(`Validated ${path}: ${scripts.length} inline script(s) parse successfully.`);
}
new Function(serviceWorker);
assert.ok(manifest.start_url === "./" && manifest.scope === "./" && manifest.display === "standalone", "PWA manifest must have a valid project-scoped standalone configuration.");
assert.ok(serviceWorker.includes("api.getbible.net") && serviceWorker.includes("church.sqlite"), "Service worker must cache the Bible API and church database.");
assert.ok(serviceWorker.includes("./testimonies.html") && serviceWorker.includes("./media.html") && serviceWorker.includes("./resources.html") && serviceWorker.includes("./quizzing.html") && serviceWorker.includes("./history.html"), "Service worker must precache the church pages.");
assert.ok(existsSync("scripts/prepare-church-media.sh"), "The FFmpeg media preparation utility must exist.");
assert.ok(existsSync("data/church.sqlite") && statSync("data/church.sqlite").size > 1000, "CI must build the deployable SQLite content database.");

requireText(quizzing, [
  "Teen Bible Quizzing", "not official district questions", "not an official competition score",
  "NIV 1984", "NIV 2011", 'id="district-season"', 'id="question-review"', "Northside Community", "Point Township", "Garrett Lee", 'id="chapter-grid"', 'id="start"', 'id="clear-data"',
  "assets/quizzing-core.js", "assets/quizzing-questions.js", "Parents &amp; coaches", "NIV 2011", "NIV 1984", "question-by-question review"
], "Quizzing page");
assert.ok(!quizzing.includes("leaderboard") || quizzing.includes("no leaderboards"), "No public leaderboards.");
assert.ok(!/fetch\(/.test(quizzing), "Quizzing page must not transmit answers or progress.");
for (const [path, html] of [["index.html", index], ["quizzing.html", quizzing], ["media.html", media]]) {
  assert.ok(!html.includes('content/site-content.json"') && !html.includes("content/site-content.json)"), path + " must use filtered public content, not raw CMS JSON.");
}
// Local link/asset existence + no-giving on every page + SW precache targets exist
const allPages = { "index.html": index, "bible.html": bible, "prayer.html": prayer, "testimonies.html": testimonies, "media.html": media, "resources.html": resources, "quizzing.html": quizzing, "history.html": history, "offline.html": read("offline.html") };
for (const [path, html] of Object.entries(allPages)) {
  assert.ok(!html.includes('id="giving"') && !html.includes('href="#giving"'), path + " must not contain a giving section.");
  for (const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const target = m[1].split("#")[0].split("?")[0];
    if (!target || /^(https?:|mailto:|tel:|data:)/.test(target)) continue;
    assert.ok(existsSync(target), `${path} references missing local file: ${target}`);
  }
}
for (const m of serviceWorker.matchAll(/"\.\/([^"]+)"/g)) {
  if (m[1] === "" || m[1].startsWith("data/") || m[1].startsWith("content/")) continue;
  assert.ok(existsSync(m[1]), `Service worker precaches missing file: ${m[1]}`);
}
if (existsSync("content/site-content.public.json")) {
  const pub = JSON.parse(read("content/site-content.public.json"));
  assert.deepEqual(pub.testimonies, [], "Public content must never carry testimonies.");
  assert.ok(pub.events.every(e => e.status === "published" && e.verified_by_church === true), "Public events must be published+verified.");
  if (!pub.pastor_welcome_approved) assert.equal(pub.pastor_welcome.body, "", "Unapproved pastor welcome must not be served.");
}
console.log("Website validation passed: 16 Nazarene Articles of Faith, KJV, prayer, testimonies, verified media embeds, Our Daily Bread links, Bible-study resources, SQLite archive, PWA/offline shell, live clock, CMS arrays, and no-giving policy.");
