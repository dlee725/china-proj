---
trigger: glob
globs:
  - "db/**"
  - "src/lib/schemas/**"
  - "src/lib/geo/**"
  - "src/data/**"
  - "**/*.gpx"
  - "**/*.geojson"
description: Enforces strict WGS-84 (EPSG:4326) geospatial standards across all schemas, seeds, tracks, and spatial queries.
---

# Rule: Strict WGS-84 (`EPSG:4326`) Geospatial Standard

1. **Single Coordinate System**: Every stored, processed, API-returned, and exported coordinate MUST use **WGS-84 (`EPSG:4326`)** with `(longitude, latitude)` ordering in GeoJSON/PostGIS and `(lat, lon)` in GPX XML.
2. **Zero GCJ-02 / BD-09 Persistence**: NEVER store, cache, seed, or export GCJ-02 ("Mars Coordinates") or BD-09 coordinates. Any geometry originating from Chinese mapping apps (Amap/Gaode, Baidu, Tencent, 2bulu/两步路, Foooooot/六只脚) MUST be converted to WGS-84 and verified against satellite imagery or known WGS-84 control points prior to ingestion.
3. **China Bounds Validation**: All China hiking coordinates MUST validate within `latitude ∈ [18, 54]` and `longitude ∈ [73, 135]`.
4. **Elevation Sanity**: Where 3D elevation (`z` / `elevation_m`) is present, values MUST fall within `[-200, 9000]` meters and contain no `NaN` or `Infinity`.
5. **Audit Provenance**: Stage tracks MUST NOT be marked export-ready (`source_crs_audited: true`) until CRS conversion and drift checks have passed.
