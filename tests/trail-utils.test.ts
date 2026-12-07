import { describe, expect, it } from "vitest";
import { PILOT_DATASET } from "@/data/pilot-data";
import {
  buildElevationProfile,
  buildGpxXml,
  haversineKm,
} from "@/lib/geo/trail-utils";

describe("WGS-84 trail utilities (src/lib/geo/trail-utils.ts)", () => {
  it("computes accurate WGS-84 Haversine distance in km", () => {
    const dist = haversineKm([100.0751, 27.1932], [100.1294, 27.2248]);
    expect(dist).toBeGreaterThan(5);
    expect(dist).toBeLessThan(8);
    expect(haversineKm([100.0, 27.0], [100.0, 27.0])).toBe(0);
  });

  it("builds a monotonically increasing elevation profile preserving elevations and stage numbers", () => {
    const tlgStages = PILOT_DATASET.stages.filter(
      (s) => s.trail_id === PILOT_DATASET.trails[0].id,
    );
    const profile = buildElevationProfile(tlgStages);
    expect(profile.length).toBeGreaterThan(0);

    for (let i = 1; i < profile.length; i += 1) {
      expect(profile[i].distanceKm).toBeGreaterThanOrEqual(
        profile[i - 1].distanceKm,
      );
    }

    expect(profile.some((pt) => pt.elevationM === 2670)).toBe(true);
    expect(profile[0].stageNumber).toBe(1);
  });

  it("exports valid WGS-84 GPX 1.1 with (lat, lon) attributes and skips unaudited stages", () => {
    const trail = PILOT_DATASET.trails[0];
    const auditedStage = PILOT_DATASET.stages[0];
    const unauditedStage = {
      ...auditedStage,
      id: "22222222-2222-4222-8222-222222229999",
      stage_number: 99,
      name_en: "Unaudited Segment",
      source_crs_audited: false,
    };
    const pois = PILOT_DATASET.pois.filter((p) => p.trail_id === trail.id);

    const gpx = buildGpxXml(trail, [auditedStage, unauditedStage], pois);
    expect(gpx).toContain('<gpx version="1.1"');
    expect(gpx).toContain('lat="27.193200" lon="100.075100"');
    expect(gpx).toContain("<ele>2670</ele>");
    expect(gpx).toContain(auditedStage.name_en);
    expect(gpx).not.toContain("Unaudited Segment");
  });

  it("refuses to export GPX for wild_unrestored or closed_permanent trails", () => {
    const wildTrail = {
      ...PILOT_DATASET.trails[0],
      route_status: "wild_unrestored" as const,
      is_published: false,
    };
    const closedTrail = {
      ...PILOT_DATASET.trails[0],
      route_status: "closed_permanent" as const,
      is_published: false,
    };

    expect(() => buildGpxXml(wildTrail, PILOT_DATASET.stages, [])).toThrow();
    expect(() => buildGpxXml(closedTrail, PILOT_DATASET.stages, [])).toThrow();
  });
});
