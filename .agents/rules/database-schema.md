---
trigger: glob
globs:
  - "db/**"
  - "src/lib/schemas/**"
  - "src/db/**"
description: Enforces PostGIS SRID=4326 conventions, mandatory bilingual columns, spatial indexing, and Zod schema parity.
---

# Rule: Database Schema & Zod Parity

1. **PostGIS `SRID=4326` Only**:
   - All spatial columns MUST specify `SRID 4326` explicitly (e.g., `geometry(Point, 4326)`, `geometry(LineString, 4326)`, `geometry(LineStringZ, 4326)`).
   - Every spatial column MUST have a corresponding `GIST` index.
2. **Mandatory Bilingual Columns**:
   - Every user-facing entity (`trails`, `stages`, `pois`, `lodging`, `permits_and_alerts`, `bilingual_cards`) MUST define paired `_en` and `_zh` columns as `TEXT NOT NULL` with `CHECK (length(trim(col)) > 0)`.
3. **Database-Level Safety Guardrails**:
   - `trails` MUST enforce a `CHECK` constraint preventing `is_published = TRUE` when `route_status IN ('closed_permanent', 'wild_unrestored')` or when `compliance_verified_at IS NULL`.
4. **Schema Parity with Zod**:
   - Any change to table columns, enums, or `CHECK` constraints in `db/schema.sql` MUST be mirrored in `src/lib/schemas/` and covered by tests in `tests/`.
5. **UUID Primary Keys & Audit Timestamps**:
   - All core tables MUST use `UUID` primary keys and `TIMESTAMPTZ` `created_at` / `updated_at` columns.
