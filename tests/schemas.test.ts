import { describe, expect, it } from "vitest";
import {
  BilingualCardSchema,
  LodgingSchema,
  PermitAlertSchema,
  PoiSchema,
  StageSchema,
  TrailSchema,
} from "@/lib/schemas";
import { PILOT_DATASET } from "@/data/pilot-data";

describe("Core domain Zod invariants", () => {
  it("rejects non-WGS-84 CRS values (e.g. GCJ-02 / BD-09)", () => {
    const gcjTrail = {
      ...PILOT_DATASET.trails[0],
      crs: "GCJ-02",
    };
    const result = TrailSchema.safeParse(gcjTrail);
    expect(result.success).toBe(false);
  });

  it("rejects coordinates outside China WGS-84 bounds", () => {
    const outOfBoundsPoi = {
      ...PILOT_DATASET.pois[0],
      location: { type: "Point", coordinates: [-122.4194, 37.7749] },
    };
    const result = PoiSchema.safeParse(outOfBoundsPoi);
    expect(result.success).toBe(false);
  });

  it("rejects publishing permanently closed routes or trails without a compliance timestamp", () => {
    const closedRoute = {
      ...PILOT_DATASET.trails[0],
      route_status: "closed_permanent",
      is_published: true,
    };
    const unauditedRoute = {
      ...PILOT_DATASET.trails[0],
      route_status: "closed_temporary",
      compliance_verified_at: null,
      is_published: true,
    };

    expect(TrailSchema.safeParse(closedRoute).success).toBe(false);
    expect(TrailSchema.safeParse(unauditedRoute).success).toBe(false);
  });

  it("rejects missing or non-Chinese Simplified Chinese fields", () => {
    const missingZhCard = {
      ...PILOT_DATASET.bilingual_cards[0],
      phrase_zh: "English only placeholder",
    };
    expect(BilingualCardSchema.safeParse(missingZhCard).success).toBe(false);

    const emptyEnLodging = {
      ...PILOT_DATASET.lodging[0],
      name_en: "   ",
    };
    expect(LodgingSchema.safeParse(emptyEnLodging).success).toBe(false);
  });

  it("requires source_crs_audited = true before exposing a GPX download URL", () => {
    const unauditedStage = {
      ...PILOT_DATASET.stages[0],
      source_crs_audited: false,
      gpx_download_url: "https://tracks.example.com/gpx/unaudited.gpx",
    };
    expect(StageSchema.safeParse(unauditedStage).success).toBe(false);
  });

  it("rejects permits/alerts where effective_to precedes effective_from", () => {
    const invalidAlert = {
      ...PILOT_DATASET.permits_and_alerts[0],
      effective_from: "2026-06-01T00:00:00Z",
      effective_to: "2026-05-01T00:00:00Z",
    };
    expect(PermitAlertSchema.safeParse(invalidAlert).success).toBe(false);
  });
});
