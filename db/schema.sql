-- Self-Guided China Hiking Platform — PostGIS-Ready Schema
-- Core Invariants:
--   1. Strict WGS-84 (EPSG:4326) for all stored geometries. No GCJ-02 or BD-09.
--   2. Mandatory non-empty English (_en) and Simplified Chinese (_zh) fields.
--   3. Closed permanent and unrestored "wild" routes can NEVER be published.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE trail_difficulty AS ENUM (
  'easy',
  'moderate',
  'challenging',
  'strenuous'
);

CREATE TYPE route_access_status AS ENUM (
  'open',
  'seasonal_open',
  'closed_temporary',
  'closed_permanent',
  'wild_unrestored'
);

CREATE TYPE poi_category AS ENUM (
  'trailhead',
  'bus_stop',
  'ticket_office',
  'water_source',
  'viewpoint',
  'supply_shop',
  'emergency_exit',
  'checkpoint',
  'cable_car'
);

CREATE TYPE booking_channel AS ENUM (
  'trip_com',
  'booking_com',
  'wechat',
  'phone',
  'direct_web'
);

CREATE TYPE price_tier AS ENUM (
  'budget',
  'midrange',
  'comfort'
);

CREATE TYPE alert_category AS ENUM (
  'scenic_ticket',
  'reservation_required',
  'border_or_entry_permit',
  'seasonal_closure',
  'weather_hazard',
  'trail_maintenance',
  'altitude_advisory'
);

CREATE TYPE alert_severity AS ENUM (
  'info',
  'advisory',
  'warning',
  'critical'
);

CREATE TYPE bilingual_card_category AS ENUM (
  'taxi_transfer',
  'bus_shuttle',
  'guesthouse_checkin',
  'luggage_storage',
  'ticket_purchase',
  'dietary',
  'emergency',
  'general'
);

-- ============================================================================
-- 1. trails
-- ============================================================================

CREATE TABLE trails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_en TEXT NOT NULL CHECK (length(trim(name_en)) > 0),
  name_zh TEXT NOT NULL CHECK (length(trim(name_zh)) > 0),
  region_en TEXT NOT NULL CHECK (length(trim(region_en)) > 0),
  region_zh TEXT NOT NULL CHECK (length(trim(region_zh)) > 0),
  province_en TEXT NOT NULL CHECK (length(trim(province_en)) > 0),
  province_zh TEXT NOT NULL CHECK (length(trim(province_zh)) > 0),
  summary_en TEXT NOT NULL CHECK (length(trim(summary_en)) > 0),
  summary_zh TEXT NOT NULL CHECK (length(trim(summary_zh)) > 0),
  difficulty trail_difficulty NOT NULL,
  distance_km NUMERIC(6, 2) NOT NULL CHECK (distance_km > 0),
  elevation_gain_m INTEGER NOT NULL CHECK (elevation_gain_m >= 0),
  max_elevation_m INTEGER NOT NULL CHECK (max_elevation_m BETWEEN -200 AND 9000),
  min_days SMALLINT NOT NULL CHECK (min_days >= 1),
  max_days SMALLINT NOT NULL CHECK (max_days >= min_days),
  crs TEXT NOT NULL DEFAULT 'EPSG:4326' CHECK (crs = 'EPSG:4326'),
  overview_geom geometry(LineString, 4326) NOT NULL,
  route_status route_access_status NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  compliance_verified_at TIMESTAMPTZ,
  compliance_notes_en TEXT NOT NULL CHECK (length(trim(compliance_notes_en)) > 0),
  compliance_notes_zh TEXT NOT NULL CHECK (length(trim(compliance_notes_zh)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT trails_publish_safety_guard CHECK (
    NOT is_published
    OR (
      route_status IN ('open', 'seasonal_open')
      AND compliance_verified_at IS NOT NULL
    )
  )
);

CREATE INDEX idx_trails_overview_geom ON trails USING GIST (overview_geom);
CREATE INDEX idx_trails_status_published ON trails (route_status, is_published);

-- ============================================================================
-- 2. stages
-- ============================================================================

CREATE TABLE stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trail_id UUID NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  stage_number SMALLINT NOT NULL CHECK (stage_number >= 1),
  name_en TEXT NOT NULL CHECK (length(trim(name_en)) > 0),
  name_zh TEXT NOT NULL CHECK (length(trim(name_zh)) > 0),
  description_en TEXT NOT NULL CHECK (length(trim(description_en)) > 0),
  description_zh TEXT NOT NULL CHECK (length(trim(description_zh)) > 0),
  start_point_en TEXT NOT NULL CHECK (length(trim(start_point_en)) > 0),
  start_point_zh TEXT NOT NULL CHECK (length(trim(start_point_zh)) > 0),
  end_point_en TEXT NOT NULL CHECK (length(trim(end_point_en)) > 0),
  end_point_zh TEXT NOT NULL CHECK (length(trim(end_point_zh)) > 0),
  distance_km NUMERIC(6, 2) NOT NULL CHECK (distance_km > 0),
  elevation_gain_m INTEGER NOT NULL CHECK (elevation_gain_m >= 0),
  elevation_loss_m INTEGER NOT NULL CHECK (elevation_loss_m >= 0),
  estimated_hours NUMERIC(4, 1) NOT NULL CHECK (estimated_hours > 0),
  crs TEXT NOT NULL DEFAULT 'EPSG:4326' CHECK (crs = 'EPSG:4326'),
  track_geom geometry(LineStringZ, 4326) NOT NULL,
  source_crs_audited BOOLEAN NOT NULL DEFAULT FALSE,
  gpx_download_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trail_id, stage_number),
  CONSTRAINT stages_gpx_requires_crs_audit CHECK (
    gpx_download_url IS NULL OR source_crs_audited = TRUE
  )
);

CREATE INDEX idx_stages_trail_id ON stages (trail_id);
CREATE INDEX idx_stages_track_geom ON stages USING GIST (track_geom);

-- ============================================================================
-- 3. pois
-- ============================================================================

CREATE TABLE pois (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trail_id UUID NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  stage_id UUID REFERENCES stages(id) ON DELETE SET NULL,
  name_en TEXT NOT NULL CHECK (length(trim(name_en)) > 0),
  name_zh TEXT NOT NULL CHECK (length(trim(name_zh)) > 0),
  category poi_category NOT NULL,
  crs TEXT NOT NULL DEFAULT 'EPSG:4326' CHECK (crs = 'EPSG:4326'),
  location geometry(Point, 4326) NOT NULL,
  elevation_m INTEGER CHECK (elevation_m IS NULL OR elevation_m BETWEEN -200 AND 9000),
  notes_en TEXT NOT NULL CHECK (length(trim(notes_en)) > 0),
  notes_zh TEXT NOT NULL CHECK (length(trim(notes_zh)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pois_trail_id ON pois (trail_id);
CREATE INDEX idx_pois_location ON pois USING GIST (location);

-- ============================================================================
-- 4. lodging
-- ============================================================================

CREATE TABLE lodging (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trail_id UUID NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  stage_id UUID REFERENCES stages(id) ON DELETE SET NULL,
  name_en TEXT NOT NULL CHECK (length(trim(name_en)) > 0),
  name_zh TEXT NOT NULL CHECK (length(trim(name_zh)) > 0),
  address_en TEXT NOT NULL CHECK (length(trim(address_en)) > 0),
  address_zh TEXT NOT NULL CHECK (length(trim(address_zh)) > 0),
  crs TEXT NOT NULL DEFAULT 'EPSG:4326' CHECK (crs = 'EPSG:4326'),
  location geometry(Point, 4326) NOT NULL,
  accepts_foreigners BOOLEAN NOT NULL,
  accepts_foreigners_verified_at TIMESTAMPTZ NOT NULL,
  booking_channel booking_channel NOT NULL,
  contact_info TEXT NOT NULL CHECK (length(trim(contact_info)) > 0),
  price_tier price_tier NOT NULL,
  notes_en TEXT NOT NULL CHECK (length(trim(notes_en)) > 0),
  notes_zh TEXT NOT NULL CHECK (length(trim(notes_zh)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lodging_trail_id ON lodging (trail_id);
CREATE INDEX idx_lodging_location ON lodging USING GIST (location);

-- ============================================================================
-- 5. permits_and_alerts
-- ============================================================================

CREATE TABLE permits_and_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trail_id UUID NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
  category alert_category NOT NULL,
  severity alert_severity NOT NULL,
  title_en TEXT NOT NULL CHECK (length(trim(title_en)) > 0),
  title_zh TEXT NOT NULL CHECK (length(trim(title_zh)) > 0),
  body_en TEXT NOT NULL CHECK (length(trim(body_en)) > 0),
  body_zh TEXT NOT NULL CHECK (length(trim(body_zh)) > 0),
  is_blocking BOOLEAN NOT NULL DEFAULT FALSE,
  effective_from TIMESTAMPTZ NOT NULL,
  effective_to TIMESTAMPTZ,
  source_url TEXT,
  last_verified_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT alerts_effective_range CHECK (
    effective_to IS NULL OR effective_to >= effective_from
  )
);

CREATE INDEX idx_permits_alerts_trail_id ON permits_and_alerts (trail_id);
CREATE INDEX idx_permits_alerts_blocking ON permits_and_alerts (trail_id, is_blocking);

-- ============================================================================
-- 6. bilingual_cards
-- ============================================================================

CREATE TABLE bilingual_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trail_id UUID REFERENCES trails(id) ON DELETE CASCADE,
  poi_id UUID REFERENCES pois(id) ON DELETE SET NULL,
  lodging_id UUID REFERENCES lodging(id) ON DELETE SET NULL,
  context_category bilingual_card_category NOT NULL,
  title_en TEXT NOT NULL CHECK (length(trim(title_en)) > 0),
  title_zh TEXT NOT NULL CHECK (length(trim(title_zh)) > 0),
  phrase_en TEXT NOT NULL CHECK (length(trim(phrase_en)) > 0),
  phrase_zh TEXT NOT NULL CHECK (length(trim(phrase_zh)) > 0),
  pinyin TEXT,
  usage_note_en TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bilingual_cards_trail_id ON bilingual_cards (trail_id);

-- ============================================================================
-- Safe Published Trails View
-- ============================================================================

CREATE VIEW published_trails AS
SELECT *
FROM trails
WHERE is_published = TRUE
  AND route_status IN ('open', 'seasonal_open')
  AND compliance_verified_at IS NOT NULL;

-- ============================================================================
-- Private Admin-Only Concierge Tables (RLS Protected — Zero Public Access)
-- Enforces .agents/rules/private-ops-security.md
-- ============================================================================

CREATE TYPE fulfillment_channel AS ENUM (
  'licensed_partner',
  'pay_at_property_hold'
);

CREATE TYPE booking_request_status AS ENUM (
  'new',
  'drafting_outreach',
  'awaiting_vendor',
  'held_pending_payment',
  'confirmed',
  'completed',
  'cancelled',
  'failed'
);

CREATE TYPE outreach_direction AS ENUM (
  'outbound_draft',
  'inbound_reply'
);

CREATE TABLE private_vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lodging_id UUID REFERENCES lodging(id) ON DELETE SET NULL,
  trail_id UUID REFERENCES trails(id) ON DELETE SET NULL,
  poi_id UUID REFERENCES pois(id) ON DELETE SET NULL,
  vendor_name_en TEXT NOT NULL CHECK (length(trim(vendor_name_en)) > 0),
  vendor_name_zh TEXT NOT NULL CHECK (length(trim(vendor_name_zh)) > 0),
  contact_person_name TEXT NOT NULL CHECK (length(trim(contact_person_name)) > 0),
  wechat_id TEXT NOT NULL CHECK (length(trim(wechat_id)) > 0),
  phone_number TEXT NOT NULL CHECK (length(trim(phone_number)) > 0),
  net_rate_cny INTEGER CHECK (net_rate_cny IS NULL OR net_rate_cny >= 0),
  currency TEXT NOT NULL DEFAULT 'CNY',
  fulfillment_mode fulfillment_channel NOT NULL,
  licensed_partner_ref TEXT,
  hold_policy_notes TEXT,
  accepts_foreigners_verified_at TIMESTAMPTZ NOT NULL,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT private_vendors_licensed_partner_check CHECK (
    fulfillment_mode <> 'licensed_partner' OR (licensed_partner_ref IS NOT NULL AND length(trim(licensed_partner_ref)) > 0)
  )
);

CREATE TABLE booking_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  trail_id UUID NOT NULL REFERENCES trails(id) ON DELETE RESTRICT,
  lodging_id UUID REFERENCES lodging(id) ON DELETE SET NULL,
  private_vendor_id UUID REFERENCES private_vendors(id) ON DELETE SET NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  party_size SMALLINT NOT NULL CHECK (party_size BETWEEN 1 AND 20),
  room_preferences TEXT NOT NULL,
  special_requests TEXT,
  fulfillment_channel fulfillment_channel NOT NULL,
  status booking_request_status NOT NULL DEFAULT 'new',
  quoted_rate_cny INTEGER CHECK (quoted_rate_cny IS NULL OR quoted_rate_cny >= 0),
  net_rate_cny INTEGER CHECK (net_rate_cny IS NULL OR net_rate_cny >= 0),
  vendor_confirmation_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT booking_dates_valid CHECK (check_out_date >= check_in_date)
);

CREATE TABLE hiker_traveler_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_request_id UUID NOT NULL UNIQUE REFERENCES booking_requests(id) ON DELETE CASCADE,
  full_name_enc TEXT,
  passport_number_enc TEXT,
  passport_expiry_enc TEXT,
  contact_email_enc TEXT,
  nationality CHAR(2) NOT NULL,
  encryption_key_version TEXT NOT NULL DEFAULT 'v1',
  trip_end_date DATE NOT NULL,
  purge_after TIMESTAMPTZ NOT NULL GENERATED ALWAYS AS ((trip_end_date + INTERVAL '14 days')::timestamptz) STORED,
  purged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE vendor_outreach_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_request_id UUID NOT NULL REFERENCES booking_requests(id) ON DELETE CASCADE,
  private_vendor_id UUID NOT NULL REFERENCES private_vendors(id) ON DELETE RESTRICT,
  direction outreach_direction NOT NULL,
  draft_zh TEXT,
  draft_en TEXT,
  raw_reply_zh TEXT,
  parsed_reply_json JSONB,
  sent_at TIMESTAMPTZ,
  received_at TIMESTAMPTZ,
  operator_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce strict Row-Level Security (default-deny for anon & authenticated)
ALTER TABLE private_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_vendors FORCE ROW LEVEL SECURITY;

ALTER TABLE booking_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_requests FORCE ROW LEVEL SECURITY;

ALTER TABLE hiker_traveler_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE hiker_traveler_vault FORCE ROW LEVEL SECURITY;

ALTER TABLE vendor_outreach_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_outreach_logs FORCE ROW LEVEL SECURITY;

