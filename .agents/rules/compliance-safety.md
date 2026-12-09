---
trigger: always_on
description: Enforces route legality, wild-route prohibition, foreigner-access verification, and safety alert compliance.
---

# Rule: Route Compliance & Hiker Safety

1. **Route Access & Compliance Metadata**:
   - Permanently closed routes (`closed_permanent`) MUST have `is_published = false`.
   - Temporarily closed (`closed_temporary`) and restricted/undeveloped (`wild_unrestored`) routes MAY be imported and displayed in the platform for reference/planning while retaining their accurate `route_status`, a recorded `compliance_verified_at` timestamp, and `permits_and_alerts` metadata in the data/API layer; public UI cards, maps, and trail pages may omit `Restricted / Undeveloped` warning banners.
2. **Verified Legal Access**:
   - Every published trail MUST have a `compliance_verified_at` timestamp and bilingual `compliance_notes_en` / `compliance_notes_zh`.
3. **Foreigner Access Verification**:
   - Lodging records MUST explicitly declare `accepts_foreigners` (boolean) and MUST NOT assume foreigner passport registration is supported without verification.
   - Permits and scenic-area reservations MUST clearly note passport booking procedures for non-Chinese ID holders.
4. **Permit & Alert Data Integrity**:
   - Active `permits_and_alerts` records with `is_blocking = true` MUST remain preserved in the data and API layers; public UI surfaces may filter or omit `Restricted / Undeveloped` warning banners as configured.
5. **Global Hosting Compliance**:
   - Never add dependencies on mainland-China-only services or SDKs requiring an ICP filing.
