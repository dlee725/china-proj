---
trigger: model_decision
description: "Apply when creating or editing database schemas, API routes, authentication, or admin concierge features."
---

# Rule: Private Concierge Operations & Security

This rule enforces strict isolation between public hiking content and private concierge/middleman operations (`private_vendors`, `booking_requests`, `hiker_traveler_vault`, `vendor_outreach_logs`).

## 1. Postgres / Supabase Row-Level Security (RLS)
- **Mandatory RLS**: Every private table (`private_vendors`, `booking_requests`, `hiker_traveler_vault`, `vendor_outreach_logs`) MUST have `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` and `ALTER TABLE ... FORCE ROW LEVEL SECURITY;`.
- **Default-Deny for Public Roles**: `anon` and standard `authenticated` roles MUST have **zero `SELECT`, `UPDATE`, or `DELETE` privileges** on any private table.
- **Admin / Service-Role Only**: Read and write access to private tables MUST be restricted strictly to verified admin policies or server-side service-role contexts invoked behind authenticated `/api/admin/*` handlers.

## 2. Strict API & UI Boundary Separation
- **Public `/api/trails/*` & Public Pages**:
  - MUST NEVER query, join, serialize, or return rows/columns from `private_vendors`, `booking_requests`, `hiker_traveler_vault`, or `vendor_outreach_logs`.
  - MUST NEVER expose vendor WeChat IDs, personal phone numbers, wholesale/net rates, or hiker passport PII in JSON responses, Server Component props, HTML, or client bundles.
- **Write-Only Public Concierge Intake**:
  - The public "Request Concierge Booking" drawer submits to a dedicated write-only endpoint (e.g., `POST /api/concierge/requests`), validated with Zod, which encrypts traveler PII into `hiker_traveler_vault` and returns ONLY an opaque `reference_code` and `status`—never echoing passport PII or vendor details.
- **Admin-Only `/api/admin/*` & `/admin/concierge`**:
  - Every `/api/admin/*` route handler and `/admin/concierge` page/layout MUST enforce server-side admin authentication and role authorization before executing any query or mutation.
  - Never rely solely on client-side route guards or hidden links.

## 3. Separate Public vs. Admin Zod DTOs
- Public API responses MUST be parsed through strict public Zod response schemas (explicit field allowlist / `.strict()`) so accidental `SELECT *` queries or joined private columns fail validation before leaving the server.

## 4. Encrypted Passport Vault & 14-Day Auto-Purge
- All passport fields in `hiker_traveler_vault` (`full_name_enc`, `passport_number_enc`, `passport_expiry_enc`, `contact_email_enc`) MUST be encrypted at rest using application-layer AEAD or managed KMS envelope encryption.
- NEVER write plaintext passport numbers, traveler names, or vendor WeChat IDs to application logs, error trackers, or analytics events.
- Every vault record MUST set `purge_after = trip_end_date + INTERVAL '14 days'` and be automatically purged by a scheduled job once expired.

## 5. Licensed Fulfillment Compliance Guardrail
- Every `booking_requests` and `private_vendors` record MUST explicitly enforce `fulfillment_channel` / `fulfillment_mode` in `('licensed_partner', 'pay_at_property_hold')`.
- Direct unlicensed travel-agency packaging is prohibited; concierge workflows MUST either route through a licensed inbound travel partner or arrange a pay-at-property hold.
