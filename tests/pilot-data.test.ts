import { describe, expect, it } from "vitest";
import { PILOT_DATASET, PilotDatasetSchema } from "@/data/pilot-data";

describe("Pilot dataset integrity", () => {
  it("passes full Zod validation across all 6 core entities", () => {
    const parsed = PilotDatasetSchema.safeParse(PILOT_DATASET);
    expect(parsed.success).toBe(true);
  });

  it("includes both active Yunnan pilot destinations: Tiger Leaping Gorge and Yubeng Village", () => {
    const slugs = PILOT_DATASET.trails.map((t) => t.slug);
    expect(slugs).toContain("tiger-leaping-gorge-high-trail");
    expect(slugs).toContain("yubeng-village-meili-basecamp");
    expect(slugs).not.toContain("huangshan-west-sea-loop");
  });

  it("ensures every pilot trail is legally open, published, and WGS-84 compliant", () => {
    for (const trail of PILOT_DATASET.trails) {
      expect(trail.crs).toBe("EPSG:4326");
      expect(["open", "seasonal_open"]).toContain(trail.route_status);
      expect(trail.is_published).toBe(true);
      expect(trail.compliance_verified_at).not.toBeNull();
    }
  });

  it("maintains referential integrity between trails and child entities", () => {
    const trailIds = new Set(PILOT_DATASET.trails.map((t) => t.id));
    for (const stage of PILOT_DATASET.stages) {
      expect(trailIds.has(stage.trail_id)).toBe(true);
    }
    for (const poi of PILOT_DATASET.pois) {
      expect(trailIds.has(poi.trail_id)).toBe(true);
    }
    for (const lodge of PILOT_DATASET.lodging) {
      expect(trailIds.has(lodge.trail_id)).toBe(true);
    }
    for (const alert of PILOT_DATASET.permits_and_alerts) {
      expect(trailIds.has(alert.trail_id)).toBe(true);
    }
  });
});
