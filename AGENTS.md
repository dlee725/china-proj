# AGENTS.md — Self-Guided China Hiking Platform

This repository is a self-guided China hiking platform built for international hikers. Every contributor and AI agent operating in this workspace MUST uphold the seven core invariants below without exception.

---

## Core Invariants

### 1. Strict WGS-84 (`EPSG:4326`) Geospatial Standard
- **All** stored, API-returned, and exported coordinates, tracks, and waypoints (PostGIS `geometry`/`geography`, GeoJSON, GPX, KML) MUST use **WGS-84 (`EPSG:4326`)**.
- Persisting, caching, or exporting **GCJ-02 ("Mars Coordinates")** or **BD-09** coordinates is strictly prohibited.
- Any track or POI sourced from Chinese mapping platforms MUST be converted to WGS-84 and drift-audited at ingestion time before persistence.
- Coordinates MUST fall within valid China mainland/border bounds (`lat: 18..54`, `lng: 73..135`) and pass elevation sanity checks where elevation is present.

### 2. Mandatory Bilingual Data (`English` + `Simplified Chinese`)
- All locations, trails, stages, POIs, lodging, permits/alerts, and bilingual communication cards MUST include both non-empty **English (`_en`)** and **Simplified Chinese (`_zh`, `zh-Hans`)** fields.
- Pinyin is optional and supplementary only—it MUST NEVER replace Simplified Chinese characters.

### 3. Zod Validation on All Data Boundaries
- Every data boundary—HTTP API inputs and outputs, GPX/GeoJSON ingestion pipelines, database seed/write scripts, and external data imports—MUST validate payloads using canonical Zod schemas from `src/lib/schemas/`.
- Unvalidated `any` payloads or unchecked JSON casts crossing boundaries are prohibited.

### 4. Global Hosting Without Mainland ICP Dependencies
- Application hosting, databases, object storage, authentication, analytics, and map tile providers MUST run on global infrastructure with **zero mainland China ICP filing dependencies**.
- Do NOT introduce runtime dependencies on mainland-only CDNs, SDKs, or map providers that require an ICP license or enforce GCJ-02 tile offsets (e.g., Baidu Maps or Amap JS SDKs).
- One-time offline ingestion or downloading of reference media (such as photos linked inside KML/GPX files) into local or global asset storage is permitted, provided the published app serves them from global storage rather than hotlinking mainland URLs at runtime.

### 5. Transparent Route Access & Compliance Metadata
- Permanently closed routes (`closed_permanent`) MUST NOT be published (`is_published = false`).
- Temporarily closed (`closed_temporary`) or restricted/undeveloped (`wild_unrestored`) routes MAY be imported and displayed in the platform for reference/planning while retaining their exact `route_status`, a recorded `compliance_verified_at` timestamp, and `permits_and_alerts` metadata in the data/API layer; public UI surfaces are not required to display red `Restricted / Undeveloped` warning banners.
- Every published trail MUST have a recorded `compliance_verified_at` timestamp and bilingual `compliance_notes_en` / `compliance_notes_zh`.

### 6. Private Concierge Ops & Zero Public PII / Vendor Contact Exposure
- Vendor WeChat IDs, personal phone numbers, wholesale/net rates, and hiker passport PII MUST NEVER be returned by public API routes (`/api/trails/*`, etc.), serialized in public Server Component props, or rendered in public UI components.
- Public `lodging` endpoints and UI may expose only public-safe booking metadata (e.g., concierge availability indicator or public OTA listing channel), never private vendor contact handles or internal pricing.
- All private concierge tables (`private_vendors`, `booking_requests`, `hiker_traveler_vault`, `vendor_outreach_logs`) MUST be protected by Postgres/Supabase Row-Level Security (RLS) and accessed exclusively via authenticated `/api/admin/*` endpoints.

### 7. Licensed Inbound Fulfillment Compliance
- Middleman/concierge booking fulfillment MUST route through **licensed inbound travel partners** (`licensed_partner`) or **pay-at-property holds** (`pay_at_property_hold`) rather than direct unlicensed travel-agency packaging.
- Never bundle transport, guiding, and lodging into an unlicensed direct tour package.

---

## Repository Map

- [docs/PRD.md](./docs/PRD.md) — Product requirements, 6 core domain entities, and pilot destination scope.
- `.agents/rules/` — Modular workspace rules (`geospatial-wgs84.md`, `compliance-safety.md`, `database-schema.md`, `release-audit.md`, `private-ops-security.md`).
- `.agents/skills/` — Operational skills (`gpx-ingest-convert`, `generate-bilingual-card`, `route-compliance-audit`, `vendor-outreach-draft`).
- `db/schema.sql` — PostGIS-ready PostgreSQL schema (`SRID=4326`).
- `src/lib/schemas/` — Canonical Zod schemas and inferred TypeScript types.
- `src/data/` — Zod-validated dataset (16 Yunnan routes: Tiger Leaping Gorge, Wudi Lake, 6 Yubeng Valley Series routes, and 8 Yunnan KML routes).
- `src/app/` — Next.js App Router UI and API routes.
- `tests/` — Vitest baseline test suite.

---

## Required Verification Commands

Before completing any code or schema change, run:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
