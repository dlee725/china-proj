---
trigger: always_on
description: Enforces route legality, wild-route prohibition, foreigner-access verification, and safety alert compliance.
---

# Rule: Route Compliance & Hiker Safety

1. **Strict Prohibition on Closed & Unrestored "Wild" Routes**:
   - NEVER publish, seed as published, index, or generate GPX tracks for closed trails, restricted nature-reserve core zones, border/military-permit-violating routes, or unrestored "wild" routes (e.g., Wild Great Wall / 野长城, Ao-Tai traverse / 鳌太线, closed alpine passes).
   - Any record with `route_status` of `wild_unrestored` or `closed_permanent` MUST have `is_published = false` (enforced in both Zod schemas and SQL `CHECK` constraints).
2. **Verified Legal Access**:
   - Every published trail MUST have a `compliance_verified_at` timestamp and bilingual `compliance_notes_en` / `compliance_notes_zh`.
3. **Foreigner Access Verification**:
   - Lodging records MUST explicitly declare `accepts_foreigners` (boolean) and MUST NOT assume foreigner passport registration is supported without verification.
   - Permits and scenic-area reservations MUST clearly note passport booking procedures for non-Chinese ID holders.
4. **Blocking Alerts**:
   - Active `permits_and_alerts` with `is_blocking = true` MUST be surfaced prominently to hikers and MUST NOT be silently hidden in API or UI responses.
5. **Global Hosting Compliance**:
   - Never add dependencies on mainland-China-only services or SDKs requiring an ICP filing.
