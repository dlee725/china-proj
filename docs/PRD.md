# Product Requirements Document (PRD)

## 1. Product Vision

Build a trustworthy, self-guided hiking platform for international hikers exploring mainland China's legally accessible, world-class mountain trails. International hikers face four recurring barriers in China:

1. **Coordinate Mismatch**: Domestic Chinese maps use GCJ-02/BD-09 offsets (~100–700m drift), breaking standard international GPS devices and offline apps (Gaia GPS, Organic Maps, Garmin, AllTrails) that expect WGS-84.
2. **Language Friction at Logistics Touchpoints**: Getting from a train station to a trailhead, checking into a village guesthouse, buying scenic-area shuttle tickets, or communicating dietary/emergency needs requires clear Simplified Chinese text.
3. **Opaque Access, Permits & Foreigner Lodging Rules**: Ticket reservations, seasonal snow/landslide closures, and whether a guesthouse can legally register foreign passports are rarely documented accurately in English.
4. **Route Legality & Safety Ambiguity**: Informal blogs frequently conflate legal scenic trails with closed reserves or unrestored "wild" routes.

This platform solves these gaps with **WGS-84-verified GPX tracks**, **bilingual offline communication cards**, **verified foreigner-accessible lodging**, and **strictly audited legal-access trail guides**, hosted globally without mainland ICP dependencies.

---

## 2. Pilot Scope (Phase 1)

Phase 1 focuses on **three flagship, legally accessible destinations** representing distinct logistics profiles:

| Pilot Destination | Simplified Chinese | Province | Trek Profile | Key Operational Focus |
| :--- | :--- | :--- | :--- | :--- |
| **Tiger Leaping Gorge (High Trail)** | 虎跳峡高路徒步 | Yunnan (云南) | 2-day classic village-to-village trek (~22 km) | Qiaotou / Naxi Family → 28 Bends → Tea Horse → Halfway → Tina's; luggage transfer; Lijiang/Shangri-La bus logistics. |
| **Yubeng Village** | 雨崩村 | Yunnan (云南) | 3–4 day alpine basecamp network (~35 km total) | Xidang trailhead → Upper/Lower Yubeng; Sacred Waterfall (神瀑) & Ice Lake (冰湖) day hikes; altitude/snow alerts; local Tibetan guesthouses & jeep/mule transfer cards. |
| **Huangshan (Yellow Mountain)** | 黄山 | Anhui (安徽) | 1–2 day UNESCO mountain loop (~18 km) | South/North gates, West Sea Grand Canyon (西海大峡谷), summit hotels, mandatory timed-entry ticketing, cable car/shuttle logistics, winter trail closures. |

---

## 3. Core Domain Entities (6 Tables)

All entities enforce **WGS-84 (`EPSG:4326`)** geometry and **mandatory English (`_en`) + Simplified Chinese (`_zh`)** text fields, validated via Zod (`src/lib/schemas/`) and persisted in PostgreSQL + PostGIS (`db/schema.sql`).

### 3.1 `trails`
Top-level hiking destination or multi-day route container.
- **Identity & Naming**: `id` (UUID), `slug` (unique), `name_en`, `name_zh`, `region_en`, `region_zh`, `province_en`, `province_zh`, `summary_en`, `summary_zh`.
- **Metrics**: `difficulty` (`easy | moderate | challenging | strenuous`), `distance_km`, `elevation_gain_m`, `max_elevation_m`, `min_days`, `max_days`.
- **Geospatial**: `crs` (strictly `EPSG:4326`), `overview_geom` (`geometry(LineString, 4326)`).
- **Safety & Compliance**: `route_status` (`open | seasonal_open | closed_temporary | closed_permanent | wild_unrestored`), `is_published` (boolean — **MUST be `false`** for `closed_permanent` and `wild_unrestored`), `compliance_verified_at`, `compliance_notes_en`, `compliance_notes_zh`.

### 3.2 `stages`
Ordered daily segments belonging to a `trail`.
- **Identity & Ordering**: `id` (UUID), `trail_id` (FK → `trails.id`), `stage_number` (positive integer, unique per trail), `name_en`, `name_zh`, `description_en`, `description_zh`.
- **Endpoints & Stats**: `start_point_en`, `start_point_zh`, `end_point_en`, `end_point_zh`, `distance_km`, `elevation_gain_m`, `elevation_loss_m`, `estimated_hours`.
- **Geospatial & GPX**: `crs` (`EPSG:4326`), `track_geom` (`geometry(LineStringZ, 4326)`), `source_crs_audited` (boolean, must be `true` before GPX export), `gpx_download_url` (nullable).

### 3.3 `pois`
Actionable waypoints along trails, stages, and gateway towns.
- **Identity**: `id` (UUID), `trail_id` (FK), `stage_id` (nullable FK), `name_en`, `name_zh`, `category` (`trailhead | bus_stop | ticket_office | water_source | viewpoint | supply_shop | emergency_exit | checkpoint | cable_car`), `notes_en`, `notes_zh`.
- **Geospatial**: `crs` (`EPSG:4326`), `location` (`geometry(Point, 4326)`), `elevation_m` (nullable).

### 3.4 `lodging`
Trail-accessible guesthouses, mountain lodges, and gateway stays verified for international hikers.
- **Identity & Location**: `id` (UUID), `trail_id` (FK), `stage_id` (nullable FK), `name_en`, `name_zh`, `address_en`, `address_zh`, `crs` (`EPSG:4326`), `location` (`geometry(Point, 4326)`).
- **International Readiness**: `accepts_foreigners` (boolean — must be explicitly verified), `accepts_foreigners_verified_at`, `booking_channel` (`trip_com | booking_com | concierge_request | direct_web`), `public_booking_note` (public-safe guidance only — **never** raw vendor WeChat IDs, personal phone numbers, or net rates; private contacts live exclusively in `private_vendors`), `price_tier` (`budget | midrange | comfort`), `notes_en`, `notes_zh`.

### 3.5 `permits_and_alerts`
Legal access rules, ticket reservations, foreigner registration requirements, and live or seasonal safety advisories.
- **Classification**: `id` (UUID), `trail_id` (FK), `category` (`scenic_ticket | reservation_required | border_or_entry_permit | seasonal_closure | weather_hazard | trail_maintenance | altitude_advisory`), `severity` (`info | advisory | warning | critical`).
- **Content**: `title_en`, `title_zh`, `body_en`, `body_zh`.
- **Validity & Enforcement**: `is_blocking` (boolean — blocks normal route traversal when active), `effective_from`, `effective_to` (nullable), `source_url` (nullable), `last_verified_at`.

### 3.6 `bilingual_cards`
High-contrast, offline-ready show-to-local communication cards.
- **Context**: `id` (UUID), `trail_id` (nullable FK), `poi_id` (nullable FK), `lodging_id` (nullable FK), `context_category` (`taxi_transfer | bus_shuttle | guesthouse_checkin | luggage_storage | ticket_purchase | dietary | emergency | general`).
- **Content**: `title_en`, `title_zh`, `phrase_en`, `phrase_zh`, `pinyin` (optional), `usage_note_en` (optional).

---

## 4. Private Admin-Only Concierge Entities (4 Tables — RLS Protected)

To support a private middleman/concierge booking model where the operator acts as the booking intermediary while keeping vendor contacts, net rates, and hiker passport PII strictly hidden from the public, four admin-only tables are isolated behind Postgres/Supabase Row-Level Security (RLS) and `/api/admin/*` endpoints.

### 4.1 `private_vendors`
Hidden internal vendor Rolodex linked to public `lodging`, `trails`, or `pois` records. Never exposed to public APIs or UI.
- **Linkage & Identity**: `id` (UUID), `lodging_id` (nullable FK → `lodging.id`), `trail_id` (nullable FK → `trails.id`), `poi_id` (nullable FK → `pois.id`), `vendor_name_en`, `vendor_name_zh`, `contact_person_name`.
- **Private Contact & Commercial Terms**: `wechat_id` (private), `phone_number` (private), `net_rate_cny` (nullable), `currency` (default `CNY`), `hold_policy_notes`.
- **Fulfillment Compliance**: `fulfillment_mode` (`licensed_partner | pay_at_property_hold`), `licensed_partner_ref` (required when `fulfillment_mode = 'licensed_partner'`), `accepts_foreigners_verified_at`, `internal_notes`.

### 4.2 `booking_requests`
Hiker concierge booking requests submitted from the public "Request Concierge Booking" drawer and managed in `/admin/concierge`.
- **Linkage**: `id` (UUID), `reference_code` (opaque public tracking code), `trail_id` (FK), `lodging_id` (nullable FK), `private_vendor_id` (nullable FK, admin-assigned), `hiker_vault_id` (FK → `hiker_traveler_vault.id`).
- **Trip Parameters**: `check_in_date`, `check_out_date`, `party_size`, `room_preferences`, `special_requests`.
- **Workflow & Fulfillment**: `status` (`new | drafting_outreach | awaiting_vendor | held_pending_payment | confirmed | cancelled | failed`), `fulfillment_channel` (`licensed_partner | pay_at_property_hold` — direct unlicensed travel-agency packaging is prohibited), `quoted_rate_cny`, `net_rate_cny` (admin-only), `vendor_confirmation_ref`, `created_at`, `updated_at`.

### 4.3 `hiker_traveler_vault`
Encrypted passport PII vault required solely for Chinese hotel police registration and scenic-area real-name reservations, subject to mandatory **14-day post-trip auto-purge**.
- **Linkage**: `id` (UUID), `booking_request_id` (FK → `booking_requests.id`).
- **Encrypted PII Columns**: `full_name_enc`, `passport_number_enc`, `passport_expiry_enc`, `contact_email_enc`, `nationality` (ISO-3166-1 alpha-2), `encryption_key_version`.
- **Retention & Auto-Purge**: `trip_end_date` (DATE), `purge_after` (`trip_end_date + INTERVAL '14 days'`), `purged_at` (TIMESTAMPTZ, nullable). A scheduled purge job nullifies/erases all `*_enc` columns once `NOW() >= purge_after`.

### 4.4 `vendor_outreach_logs`
Immutable audit trail of Mandarin WeChat outreach drafts generated by the concierge dashboard and pasted vendor replies.
- **Linkage**: `id` (UUID), `booking_request_id` (FK), `private_vendor_id` (FK), `operator_id`.
- **Content**: `direction` (`outbound_draft | inbound_reply`), `draft_zh`, `draft_en`, `raw_reply_zh`, `parsed_reply_json` (availability, hold confirmation, quoted net rate, passport acceptance confirmation), `sent_at` (human-sent timestamp), `received_at`, `created_at`.

---

## 5. Phased Delivery Scope

- **Phase 1 (Foundation & Pilot Routes)**: Core WGS-84 trail catalog, audited GPX tracks, bilingual show-to-local cards, legal compliance audits, and pilot destinations (`tiger-leaping-gorge`, `yubeng-village`, `huangshan`, `jinshanling-simatai-west`).
- **Phase 2 (Public Concierge Intake)**:
  - Public **"Request Concierge Booking"** slide-over drawer on trail and lodging pages.
  - Collects dates, party size, room preferences, and encrypted traveler passport details via a write-only, Zod-validated intake endpoint; returns only an opaque `reference_code` and never exposes vendor WeChat IDs, personal phones, or net rates.
  - Clearly discloses fulfillment model (licensed inbound travel partner or pay-at-property hold).
- **Phase 3 (Admin Concierge Dashboard — `/admin/concierge`)**:
  - Authenticated, admin-only operations dashboard backed by `/api/admin/*` and Postgres/Supabase RLS.
  - **Private Vendor Rolodex**: Manage `private_vendors` (WeChat IDs, phones, net rates, fulfillment modes) linked to public listings.
  - **1-Click Mandarin WeChat Booking Draft Generator**: Generates polite Simplified Chinese booking/hold messages pre-filled with trip dates, party size, and foreign-passport registration verification.
  - **Vendor Reply Parser**: Parses pasted Mandarin WeChat replies into structured availability, hold references, and net rates in `vendor_outreach_logs` and `booking_requests`.

---

## 6. Non-Functional Requirements

- **Global Hosting**: Deployed outside mainland China (e.g., Vercel/Cloudflare + managed PostgreSQL/PostGIS) with zero ICP dependencies.
- **Offline-First UX**: GPX tracks export in pure WGS-84 (`EPSG:4326`); bilingual cards render legibly on mobile screens without network connectivity once cached.
- **Strict Data Quality**: 100% of API responses, seeds, and ingestion outputs pass Zod validation; automated tests verify WGS-84 bounds, bilingual completeness, and wild-route exclusion.
