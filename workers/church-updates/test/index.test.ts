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
