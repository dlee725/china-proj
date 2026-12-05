---
name: vendor-outreach-draft
description: >-
  Draft polite, structured bilingual (Simplified Chinese + English) outreach messages
  for WeChat or email to local Chinese guesthouses, shuttle drivers, or trailhead
  partners to verify foreigner passport acceptance, pricing, and seasonal availability.
  Do NOT use for hiker-facing bilingual cards, route safety audits, or automated sending.
---

# Skill: Vendor Outreach Draft

## Positive Triggers
- User asks to draft a WeChat message or email to a trailhead guesthouse, mountain lodge, luggage storage shop, or shuttle operator.
- User needs to verify whether a lodging property accepts foreign passports (`accepts_foreigners`), current room rates, or seasonal opening dates.

## Negative Triggers
- Do NOT activate for hiker-facing show-to-local communication cards (use `generate-bilingual-card`).
- Do NOT activate for route compliance sign-offs (use `route-compliance-audit`) or GPX conversion (`gpx-ingest-convert`).
- NEVER send messages automatically; always output a draft for human review first.

## Procedure
1. **Gather Target Details**: Identify the lodging or operator's `name_zh`, `name_en`, linked trail/stage, and specific verification questions (foreign passport registration, booking channel, rates, seasonal dates, luggage transfer).
2. **Draft Bilingual Outreach**:
   - Write a concise, respectful **Simplified Chinese (`zh-Hans`)** primary message optimized for WeChat (short paragraphs, bulleted questions for quick reply).
   - Provide an **English** mirror translation for internal team review.
3. **Include Verification Checklist**: List the exact `lodging` schema fields (`accepts_foreigners`, `booking_channel`, `price_tier`, `contact_info`) to update once the vendor replies.
