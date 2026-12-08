---
trigger: always_on
description: Enforces route legality, wild-route prohibition, foreigner-access verification, and safety alert compliance.
---

# Rule: Route Compliance & Hiker Safety

1. **Transparent Route Access & Mandatory Closure Warnings**:
   - Permanently closed routes (`closed_permanent`) MUST have `is_published = false`.
   - Temporarily closed (`closed_temporary`) and restricted/undeveloped (`wild_unrestored`) routes MAY be imported and displayed in the platform for reference/planning only when labeled with their accurate `route_status`, a recorded `compliance_verified_at` timestamp, and at least one active `permits_and_alerts` record with `is_blocking = true` prominently surfaced in cards and trail detail pages.
2. **Verified Legal Access**:
   - Every published trail MUST have a `compliance_verified_at` timestamp and bilingual `compliance_notes_en` / `compliance_notes_zh`.
3. **Foreigner Access Verification**:
   - Lodging records MUST explicitly declare `accepts_foreigners` (boolean) and MUST NOT assume foreigner passport registration is supported without verification.
   - Permits and scenic-area reservations MUST clearly note passport booking procedures for non-Chinese ID holders.
4. **Blocking Alerts**:
   - Active `permits_and_alerts` with `is_blocking = true` MUST be surfaced prominently to hikers and MUST NOT be silently hidden in API or UI responses.
5. **Global Hosting Compliance**:
   - Never add dependencies on mainland-China-only services or SDKs requiring an ICP filing.
