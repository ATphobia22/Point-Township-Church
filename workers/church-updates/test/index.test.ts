import { describe, expect, it } from "vitest";
import { upcomingEvents, validatePatch } from "../src/index.ts";

describe("upcomingEvents", () => {
	it("drops past events, keeps today and future", () => {
		const content = { events: [{ date: "2026-12-24" }, { date: "2026-12-01" }, { date: "2027-01-01" }] };
		expect(upcomingEvents(content, "2026-12-23")).toHaveLength(2);
	});
});

describe("validatePatch", () => {
	it("accepts events and live URL updates", () => {
		expect(validatePatch({ events: [], facebook_live_video_url: "https://www.facebook.com/x" })).toBeNull();
	});
	it("rejects unknown fields and non-https URLs", () => {
		expect(validatePatch({ giving_url: "https://example.com" })).toMatch(/not updatable/);
		expect(validatePatch({ facebook_live_video_url: "http://x" })).toMatch(/https/);
	});
});

import { applyAutomation } from "../src/index.ts";

describe("applyAutomation", () => {
	it("removes past events and live URLs over 90 days, promotes newest replay", () => {
		const content = {
			facebook_live_video_url: "https://www.facebook.com/old/videos/1/",
			events: [{ date: "2026-12-24", title: "Christmas Eve" }, { date: "2026-12-20", title: "Past" }],
			facebook_media: [
				{ media_type: "live_replay", approved: true, published_at: "2026-09-01", video_url: "https://www.facebook.com/x/videos/old/" },
				{ media_type: "live_replay", approved: true, published_at: "2026-12-15", video_url: "https://www.facebook.com/x/videos/new/?idorvanity=1" },
				{ media_type: "reel", approved: true, published_at: "2023-03-17", video_url: "https://www.facebook.com/reel/1" },
			],
		};
		const { next, changes } = applyAutomation(content, "2026-12-23", null);
		expect(next.events).toHaveLength(1);
		expect(next.facebook_media).toHaveLength(2);
		expect(next.facebook_live_video_url).toBe("https://www.facebook.com/x/videos/new/");
		expect(changes.length).toBeGreaterThan(0);
	});
	it("fetched live URL wins", () => {
		const { next } = applyAutomation({ events: [], facebook_media: [] }, "2026-12-23", "https://www.facebook.com/x/videos/live/");
		expect(next.facebook_live_video_url).toBe("https://www.facebook.com/x/videos/live/");
	});
});
