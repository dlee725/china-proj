---
trigger: model_decision
description: Activate before releasing changes, publishing new trail or lodging data, merging PRs, or deploying to production.
---

# Rule: Pre-Release Audit Checklist

Before approving a release, deployment, or trail data publication, verify every gate below:

1. **Geospatial Integrity**:
   - Confirm 100% of coordinates and geometries are WGS-84 (`EPSG:4326`) with zero GCJ-02/BD-09 references or un-audited stage tracks.
2. **Bilingual Completeness**:
   - Confirm all trails, stages, POIs, lodging, permits/alerts, and bilingual cards contain non-empty English (`_en`) and Simplified Chinese (`_zh`) values.
3. **Route Legality & Safety**:
   - Confirm zero published trails have `route_status` of `closed_permanent` or `wild_unrestored`, and all published trails have `compliance_verified_at` set.
   - Confirm active blocking `permits_and_alerts` are accurate and up to date.
4. **Zod Boundary Coverage**:
   - Confirm all API routes and data ingestion/seed paths validate through canonical Zod schemas in `src/lib/schemas/`.
5. **Global Hosting Check**:
   - Confirm no mainland ICP-dependent scripts, map SDKs, fonts, or CDNs were introduced.
6. **Automated Verification**:
   - Run and confirm passing exit codes for:
     - `npm run typecheck`
     - `npm run lint`
     - `npm test`
     - `npm run build`
