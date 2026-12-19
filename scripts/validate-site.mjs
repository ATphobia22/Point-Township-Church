import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const index = read("index.html");
const bible = read("bible.html");
const prayer = read("prayer.html");

function requireText(source, values, label) {
  for (const value of values) {
    assert.ok(source.includes(value), `${label} is missing required content: ${value}`);
  }
}

requireText(index, [
  'id="local-date-time"', 'id="faith"', 'id="resources"', 'id="daily-bread"',
  'href="bible.html"', 'href="prayer.html"',
  "https://www.swidnazarene.org/point-township",
  "https://www.swidnazarene.org/ndi",
  "https://www.swidnazarene.org/nimi",
  "https://www.swidnazarene.org/nyi",
  "https://nazarene.org/what-we-believe/",
  "KGiJra8WZQjjZwb",
  "https://odb.org/US/"
], "Homepage");
const faithArticles = index.match(/<ol class="faith-articles">([\\s\\S]*?)<\\/ol>/);
assert.ok(faithArticles, "The homepage must include the expanded Articles of Faith.");
assert.equal((faithArticles[1].match(/<li><strong>/g) || []).length, 16, "The homepage must summarize all 16 Nazarene Articles of Faith.");

assert.ok(!index.includes('id="giving"'), "The homepage must not contain a giving section.");
assert.ok(!index.includes('href="#giving"'), "The homepage must not link to a giving section.");
assert.ok(!/\bgiving\b/i.test(index), "The homepage must contain no giving references or features.");
assert.ok(index.includes("America/Chicago"), "The homepage clock must use the church's Central time zone.");
assert.ok(/setInterval\(updateChurchClock,\s*1000\)/.test(index), "The homepage clock must refresh every second.");
assert.ok(index.includes("plugins/page.php"), "The Facebook page timeline integration must remain present.");
assert.ok(index.includes('id="facebook-videos-link"') && index.includes("sk=videos"), "The Facebook video/live feed link must be present.");

const bookMatch = bible.match(/const BIBLE_BOOKS\s*=\s*(\[[\s\S]*?\]);/);
assert.ok(bookMatch, "The Bible reader must expose its book/chapter catalogue.");
const books = JSON.parse(bookMatch[1]);
assert.equal(books.length, 66, "The King James reader must include all 66 books.");
requireText(bible, [
  "https://api.getbible.net/v2/kjv/",
  'id="book-select"', 'id="chapter-select"', 'id="chapter-content"',
  "King James Version", "America/Chicago", "navigator.clipboard"
], "Bible reader");

requireText(prayer, [
  'id="prayer-request"', 'id="copy-prayer"', 'id="prayer-status"',
  "This page does not store or send prayer requests",
  "tel:+18128385182", "https://www.facebook.com/",
  "Psalm 46:10", "America/Chicago"
], "Prayer page");
assert.ok(!/\bfetch\s*\(/.test(prayer), "Prayer page must not transmit request text to a remote endpoint.");
assert.ok(!/action\s*=\s*["'][^"']+["']/i.test(prayer), "Prayer form must not silently submit to an unconfigured endpoint.");

for (const [path, html] of [["index.html", index], ["bible.html", bible], ["prayer.html", prayer]]) {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
  for (const script of scripts) new Function(script);
  console.log(`Validated ${path}: ${scripts.length} inline script(s) parse successfully.`);
}

console.log("Church website validation passed: navigation, doctrine resources, Daily Bread link, Facebook feed, live clock, 66-book KJV reader, privacy-first prayer page, and no-giving policy.");
