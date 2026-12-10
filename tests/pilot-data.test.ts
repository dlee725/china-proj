import { describe, expect, it } from "vitest";
import { PILOT_DATASET, PilotDatasetSchema } from "@/data/pilot-data";

describe("Pilot dataset integrity", () => {
  it("passes full Zod validation across all 6 core entities", () => {
    const parsed = PilotDatasetSchema.safeParse(PILOT_DATASET);
    expect(parsed.success).toBe(true);
  });

  it("includes Tiger Leaping Gorge, Wudi Lake, all 6 Yubeng routes, and 8 imported Yunnan KML routes", () => {
    const slugs = PILOT_DATASET.trails.map((t) => t.slug);
    expect(slugs).toContain("tiger-leaping-gorge-high-trail");
    expect(slugs).toContain("wudi-lake-alpine-loop");
    expect(slugs).toContain("yubeng-sacred-waterfall");
    expect(slugs).toContain("yubeng-ninong-canyon");
    expect(slugs).toContain("yubeng-xidang-access");
    expect(slugs).toContain("yubeng-ice-lake");
    expect(slugs).toContain("yubeng-nise-route");
    expect(slugs).toContain("yubeng-sacred-lake");
    expect(slugs).toContain("nanjiluo-alpine-lakes");
    expect(slugs).toContain("abuji-tso-traverse");
    expect(slugs).toContain("haba-black-lake");
    expect(slugs).not.toContain("ganheba-glacier-valley");
    expect(slugs).toContain("meili-north-slope");
    expect(slugs).toContain("qianhu-mountain-lakes");
    expect(slugs).toContain("pudacuo-niru-trail");
    expect(slugs).toContain("kongque-mountain-pass");
    expect(slugs).not.toContain("huangshan-west-sea-loop");
  });

  it("ensures every pilot trail is non-permanent, WGS-84 compliant, and restricted routes carry blocking alerts", () => {
    for (const trail of PILOT_DATASET.trails) {
      expect(trail.crs).toBe("EPSG:4326");
      expect(trail.route_status).not.toBe("closed_permanent");
      if (trail.slug === "meili-north-slope") {
        expect(trail.is_published).toBe(false);
      } else {
        expect(trail.is_published).toBe(true);
      }
      expect(trail.compliance_verified_at).not.toBeNull();

      if (
        trail.route_status === "closed_temporary" ||
        trail.route_status === "wild_unrestored"
      ) {
        const hasBlocking = PILOT_DATASET.permits_and_alerts.some(
          (a) => a.trail_id === trail.id && a.is_blocking,
        );
        expect(hasBlocking).toBe(true);
      }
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
