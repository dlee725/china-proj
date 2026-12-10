import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  loadSeenCache,
  matchTrails,
  parseRedditAtomFeed,
  resolveSuggestedPath,
  runCommunityRadar,
  scoreTravelerIntent,
} from "../scripts/fetch-community-questions";
import { SeenQuestionsCacheSchema } from "../src/lib/schemas";

const SAMPLE_ATOM_XML = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>t3_abc123</id>
    <title>Is Tiger Leaping Gorge High Trail open in May? Need GPX &amp; guesthouse advice</title>
    <link href="https://www.reddit.com/r/chinatravel/comments/abc123/tiger_leaping_gorge_advice/" />
    <author><name>/u/alpine_hiker</name></author>
    <published>2026-12-09T10:00:00+00:00</published>
    <updated>2026-12-09T10:00:00+00:00</updated>
    <content type="html">&lt;p&gt;Planning to hike Tiger Leaping Gorge solo. Does Halfway Guesthouse accept foreigners and does Garmin have GCJ-02 GPS offset?&lt;/p&gt;</content>
  </entry>
  <entry>
    <id>t3_old999</id>
    <title>Old Yubeng trip report from last week</title>
    <link href="https://www.reddit.com/r/chinatravel/comments/old999/old_yubeng_trip/" />
    <author><name>/u/old_poster</name></author>
    <published>2026-12-01T10:00:00+00:00</published>
    <updated>2026-12-01T10:00:00+00:00</updated>
    <content type="html">&lt;p&gt;Great trip to Yubeng!&lt;/p&gt;</content>
  </entry>
</feed>`;

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("Community Question Radar", () => {
  it("parses Reddit Atom RSS entries and strips HTML entities cleanly", () => {
    const entries = parseRedditAtomFeed(SAMPLE_ATOM_XML, "chinatravel");
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({
      id: "t3_abc123",
      subreddit: "chinatravel",
      author: "/u/alpine_hiker",
      title:
        "Is Tiger Leaping Gorge High Trail open in May? Need GPX & guesthouse advice",
    });
    expect(entries[0].contentText).toContain("Halfway Guesthouse");
    expect(entries[0].contentText).not.toContain("<p>");
  });

  it("matches Yunnan trails and scores high-intent traveler signals", () => {
    const title =
      "Is Yubeng Ice Lake open right now? Looking for GPX track and foreigner guesthouse booking";
    const snippet =
      "Solo traveler heading to Deqin next week, worried about GCJ-02 offset on Gaia GPS.";
    const matched = matchTrails(`${title} ${snippet}`);
    expect(matched[0]?.slug).toBe("yubeng-ice-lake");

    const intent = scoreTravelerIntent(title, snippet, matched);
    expect(intent.score).toBeGreaterThanOrEqual(70);
    expect(intent.categories).toEqual(
      expect.arrayContaining([
        "gpx_navigation",
        "access_permits",
        "lodging_logistics",
      ]),
    );
  });

  it("routes GPS-offset queries without a specific trail to the GCJ-02 guide and skips unpublished trails", () => {
    const gpsPath = resolveSuggestedPath(
      [],
      ["gpx_navigation"],
      "Why is my Garmin GPX showing a GCJ-02 offset in Yunnan?",
    );
    expect(gpsPath).toBe("/guides/china-gps-offset-gcj02-garmin-gaia");

    const unpublishedOnly = matchTrails("Meili North Slope expedition advice");
    expect(unpublishedOnly[0]?.slug).toBe("meili-north-slope");
    expect(unpublishedOnly[0]?.is_published).toBe(false);
    expect(
      resolveSuggestedPath(
        unpublishedOnly,
        ["route_advice"],
        "Meili North Slope expedition advice",
      ),
    ).toBe("/destinations/yunnan");
  });

  it("filters stale posts (>48h), deduplicates via seen-questions.json, and respects dry-run", async () => {
    const tempDir = mkdtempSync(join(tmpdir(), "radar-test-"));
    tempDirs.push(tempDir);
    const cachePath = join(tempDir, "seen-questions.json");
    const fixedNow = new Date("2026-12-09T20:00:00.000Z");

    const mockFetch: typeof fetch = async () =>
      new Response(SAMPLE_ATOM_XML, {
        status: 200,
        headers: { "Content-Type": "application/atom+xml" },
      });

    // Dry run should find 1 fresh post, skip 1 stale post, and NOT persist cache
    const drySummary = await runCommunityRadar({
      subreddits: ["chinatravel"],
      windowHours: 48,
      dryRun: true,
      cachePath,
      now: fixedNow,
      fetchImpl: mockFetch,
      delayMs: 0,
    });

    expect(drySummary.new_questions_count).toBe(1);
    expect(drySummary.skipped_stale).toBe(1);
    expect(drySummary.questions[0]?.id).toBe("t3_abc123");
    expect(drySummary.questions[0]?.suggested_path).toBe(
      "/trails/tiger-leaping-gorge-high-trail",
    );

    // Live run writes t3_abc123 into cache
    const liveSummary = await runCommunityRadar({
      subreddits: ["chinatravel"],
      windowHours: 48,
      dryRun: false,
      cachePath,
      now: fixedNow,
      fetchImpl: mockFetch,
      delayMs: 0,
    });
    expect(liveSummary.new_questions_count).toBe(1);

    const savedCache = SeenQuestionsCacheSchema.parse(
      loadSeenCache(cachePath, fixedNow.toISOString()),
    );
    expect(savedCache.seen["t3_abc123"]).toBeDefined();

    // Second live run skips t3_abc123 because it is already seen
    const secondSummary = await runCommunityRadar({
      subreddits: ["chinatravel"],
      windowHours: 48,
      dryRun: false,
      cachePath,
      now: fixedNow,
      fetchImpl: mockFetch,
      delayMs: 0,
    });
    expect(secondSummary.new_questions_count).toBe(0);
    expect(secondSummary.skipped_seen).toBe(1);
  });
});
