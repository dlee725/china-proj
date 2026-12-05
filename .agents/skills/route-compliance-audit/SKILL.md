---
name: route-compliance-audit
description: >-
  Audit a trail, stage, POI, lodging, or alert record before publication to enforce
  legal access, strict prohibition on closed or unrestored wild routes, foreigner
  access verification, WGS-84 CRS integrity, and bilingual completeness. Do NOT use
  for code-only refactors unrelated to route data or for drafting marketing copy.
---

# Skill: Route Compliance & Safety Audit

## Positive Triggers
- User asks to audit, review, or approve a trail, stage, POI, or lodging entry for publication.
- User proposes adding a new China hiking route and needs a legality/safety check (including checking for wild/unrestored or restricted reserve status).
- User prepares a release involving trail or alert updates.

## Negative Triggers
- Do NOT activate for pure UI/CSS refactors or build-tool updates that do not touch trail/domain data.
- Do NOT activate for drafting hiker show-to-local phrases (use `generate-bilingual-card`) or vendor outreach messages (use `vendor-outreach-draft`).

## Procedure
1. **Wild / Closed Route Gate (Hard Fail)**:
   - Confirm the route is NOT an unrestored "wild" route (e.g., Wild Great Wall / 野长城), closed reserve core zone, illegal traverse, or permanently closed trail.
   - Verify `route_status` is `open` or `seasonal_open` before allowing `is_published: true`.
2. **Permits & Blocking Alerts Check**:
   - Confirm active `permits_and_alerts` exist for scenic tickets, reservations, seasonal closures, and altitude/weather hazards, with accurate `last_verified_at` timestamps.
3. **Foreigner Access Check**:
   - Confirm every linked `lodging` entry explicitly documents `accepts_foreigners` and passport check-in notes.
4. **WGS-84 & Bilingual Completeness**:
   - Confirm `crs === "EPSG:4326"`, `source_crs_audited === true` on all stages, and non-empty `_en` and `_zh` fields across all linked records.
5. **Record Outcome**: Output a concise pass/fail audit summary with blocking issues (if any), and verify with `npm test`.
