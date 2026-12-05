---
name: generate-bilingual-card
description: >-
  Create accurate, offline-ready English and Simplified Chinese (+ optional Pinyin)
  show-to-local communication cards for hikers (taxi transfers, guesthouse check-in,
  bus/shuttle tickets, dietary needs, emergencies), validated against BilingualCardSchema.
  Do NOT use for GPX conversion, legal/compliance audits, or vendor outreach emails.
---

# Skill: Generate Bilingual Communication Card

## Positive Triggers
- User asks to create or update a show-to-local card for a trail, POI, or guesthouse (e.g., "taxi to Xidang trailhead", "luggage storage at Qiaotou", "passport check-in at Halfway Guesthouse").
- User wants to add dietary, emergency, shuttle, or ticket-window phrases for international hikers.

## Negative Triggers
- Do NOT activate for negotiating with or emailing guesthouse owners/vendors (use `vendor-outreach-draft`).
- Do NOT activate for determining route legality or permit policy (use `route-compliance-audit`).
- Do NOT activate for GPX/GeoJSON coordinate processing (use `gpx-ingest-convert`).

## Procedure
1. **Identify Context**: Determine `context_category` (`taxi_transfer`, `bus_shuttle`, `guesthouse_checkin`, `luggage_storage`, `ticket_purchase`, `dietary`, `emergency`, `general`) and link `trail_id`, `poi_id`, or `lodging_id`.
2. **Draft Natural Bilingual Copy**:
   - Write concise, unambiguous **English** (`title_en`, `phrase_en`).
   - Write polite, locally natural **Simplified Chinese (`zh-Hans`)** (`title_zh`, `phrase_zh`) suitable for showing directly on a phone screen to a driver, ticket clerk, or guesthouse host.
   - Include `pinyin` for key place names or spoken phrases when helpful, never as a substitute for Simplified Chinese characters.
3. **Validate Schema**: Validate the resulting object against `BilingualCardSchema` in `src/lib/schemas/entities.ts`.
4. **Verify**: Run `npm test` to confirm bilingual completeness and schema compliance.
