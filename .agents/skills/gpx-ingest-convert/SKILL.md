---
name: gpx-ingest-convert
description: >-
  Ingest raw GPX, KML, or GeoJSON hiking tracks, detect and convert GCJ-02 or BD-09
  coordinates to strict WGS-84 (EPSG:4326), validate China bounds and elevation, and
  output Zod-validated stage/trail geometry. Do NOT use for UI work, writing bilingual
  cards, or creating unverified/wild routes.
---

# Skill: GPX Ingest & WGS-84 Conversion

## Positive Triggers
- User provides a GPX, KML, or GeoJSON track (e.g., from 2bulu/两步路, Foooooot/六只脚, Garmin, or Gaia GPS) to import into a trail or stage.
- User asks to fix GPS offset drift (GCJ-02 / BD-09 → WGS-84) on China trail data.
- User asks to compute distance, elevation gain/loss, or GeoJSON `LineStringZ` from raw track files.

## Negative Triggers
- Do NOT activate for UI layout, Tailwind styling, or API routing unrelated to track ingestion.
- Do NOT activate for drafting bilingual cards or vendor outreach messages.
- Do NOT activate to ingest or publish closed, restricted, or unrestored "wild" routes (escalate to `route-compliance-audit` and reject).

## Procedure
1. **Verify Legality First**: Confirm the track belongs to a legally accessible trail (`open` or `seasonal_open`). Abort immediately if the route is closed or unrestored/wild.
2. **Identify Source CRS**: Inspect file metadata and compare trailhead/junction points against known WGS-84 reference points to determine if the source is `WGS-84`, `GCJ-02`, or `BD-09`.
3. **Convert to WGS-84 (`EPSG:4326`)**: If source CRS is `GCJ-02` or `BD-09`, apply inverse transformation to WGS-84 and verify residual drift is within acceptable tolerance (< 15m against satellite/control points).
4. **Sanitize & Validate**:
   - Strip invalid/`NaN` points and verify `lat ∈ [18, 54]`, `lng ∈ [73, 135]`, `ele ∈ [-200, 9000]`.
   - Validate output against `StageSchema` / `TrailSchema` in `src/lib/schemas/entities.ts`.
   - Set `crs: "EPSG:4326"` and `source_crs_audited: true` only after drift verification passes.
5. **Verify**: Run `npm test` to confirm all geospatial schema assertions pass.
