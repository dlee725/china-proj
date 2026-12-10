---
name: community-reply-radar
description: >-
  Find recent or unanswered traveler questions about our 16 Yunnan hiking trails across
  public Reddit communities (and optional TripAdvisor/forum web checks), match them to
  our live trail catalog, and generate a daily Markdown action sheet at
  docs/daily-leads/YYYY-MM-DD.md with helpful, non-spammy 90/10 value-first draft replies.
  Do NOT use for automated posting/sending, vendor outreach emails, or exposing private
  concierge data.
---

# Skill: Community Reply Radar

## Positive Triggers
- User asks to run the daily community question radar or find recent traveler questions about our 16 Yunnan trails.
- User asks to generate today's lead/action sheet in `docs/daily-leads/YYYY-MM-DD.md`.
- Triggered by the scheduled 8:00 AM HKT daily radar automation.

## Negative Triggers
- **NEVER auto-post, submit, or send replies** to Reddit, TripAdvisor, or any external forum. Always output human-reviewed drafts in `docs/daily-leads/YYYY-MM-DD.md`.
- Do NOT use for vendor WeChat/email outreach (use `vendor-outreach-draft`).
- Do NOT use for hiker-facing show-to-local communication cards (use `generate-bilingual-card`).

---

## Strict Security & Compliance Guardrails (Non-Negotiable)
Before finalizing any drafted reply, verify every draft against `@AGENTS.md` and `@.agents/rules/private-ops-security.md`:
1. **Zero Private Concierge / Vendor Data**: NEVER include `private_vendors` contacts (`wechat_id`, `phone_cn`, wholesale/net rates), `booking_requests`, `hiker_traveler_vault` PII, or internal ops notes.
2. **Public Catalog Only**: Ground facts strictly in public data from `PILOT_DATASET` (`src/data/pilot-data.ts`) — specifically `trails`, `stages`, `pois`, public `lodging` metadata (`accepts_foreigners`, `booking_channel`, `price_tier`), and `permits_and_alerts`.
3. **Accurate Route Access & Safety**:
   - NEVER recommend a `closed_permanent` or unpublished (`is_published: false`) route as an open hike.
   - If a traveler asks about a `closed_temporary` route (e.g., `yubeng-ice-lake`, `nanjiluo-alpine-lakes`) or `wild_unrestored` route, state the current `route_status` and relevant `permits_and_alerts` transparently.
   - For lodging questions, mention foreigner passport registration (`accepts_foreigners`) accurately without guessing.
4. **Strict WGS-84 Standard**: When giving GPS/GPX advice, remind hikers about the China GCJ-02 ("Mars Coordinates") offset and point to WGS-84 (`EPSG:4326`) tracks.

---

## Procedure

### Step 1: Fetch & Score Recent Reddit Questions
Run the question-fetcher script to scan `r/chinatravel`, `r/solotravel`, `r/hiking`, and `r/backpacking` for the last 48 hours and deduplicate against `data/seen-questions.json`:

```bash
npx tsx scripts/fetch-community-questions.ts
```

*(Use `--dry-run` if testing without updating `data/seen-questions.json`.)*

### Step 2: Supplementary Web Search Check (TripAdvisor / Forums / Reddit Fallback)
Run targeted `search_web` queries for newly indexed threads from the past 48–72 hours—especially if Step 1 reports Reddit RSS `HTTP 429` rate-limit warnings:
- `site:reddit.com/r/chinatravel ("Tiger Leaping Gorge" OR "Yubeng" OR "Wudi Lake" OR "Nanjiluo" OR "Yunnan") hike`
- `site:tripadvisor.com "Tiger Leaping Gorge" OR "Yubeng" hike`
- `"Yubeng" OR "Wudi Lake" OR "Nanjiluo" OR "Abuji Tso" hiking GPX OR guesthouse forum`

Skip any thread already recorded in `data/seen-questions.json` or older than 48–72 hours.

### Step 3: Match to Our 16-Trail Yunnan Catalog
For each high-intent question (`intent_score >= 30`, or top 5–10 leads):
- Inspect `matched_trails` and `suggested_path` from the script output.
- Cross-check trail details (`distance_km`, `elevation_gain_m`, `max_elevation_m`, `min_days`–`max_days`, `route_status`, `compliance_notes_en`, `permits_and_alerts`, and public `lodging`) in `src/data/pilot-data.ts`.
- Select the most relevant public destination path:
  - Specific trail: `/trails/<slug>`
  - Yunnan hub: `/destinations/yunnan`
  - All trails index: `/trails`
  - Public lodging directory: `/lodging`
  - China GPS / GCJ-02 guide: `/guides/china-gps-offset-gcj02-garmin-gaia`

### Step 4: Draft 90/10 Value-First Replies
For each selected lead, write a helpful, conversational, non-spammy comment:
- **90% Complete Answer Inside the Comment**: Directly solve the hiker's core bottleneck (stage breakdown, realistic hiking hours, elevation/acclimatization, seasonal snow/closure status, luggage storage, passport-friendly guesthouses, or GCJ-02 GPS offset fix) so the reply is genuinely useful even if they never click a link.
- **10% Natural Link**: Include at most one natural, non-promotional reference to the matching trail or guide page (e.g., *"If you want the clean WGS-84 GPX track and stage-by-stage elevation profile, we keep an updated breakdown here: `<SITE_URL>/trails/<slug>`"*).
- Match the tone of the subreddit (helpful fellow hiker, zero marketing fluff, zero exclamation-mark spam).

### Step 5: Write Daily Action Sheet (`docs/daily-leads/YYYY-MM-DD.md`)
Save the output to `docs/daily-leads/YYYY-MM-DD.md` (using today's local date in `YYYY-MM-DD` format). If zero new high-intent questions were found, still write a brief dated log noting the scan stats and `0 new high-intent leads`.

Use this exact Markdown structure:

```markdown
# Community Question Radar — YYYY-MM-DD

- **Generated:** <ISO timestamp>
- **Window:** Last 48 hours
- **Sources Scanned:** r/chinatravel, r/solotravel, r/hiking, r/backpacking (+ optional web search)
- **New High-Intent Leads:** <count>

---

## Lead 1: <Post Title>
- **Platform:** Reddit (`r/<subreddit>`) | TripAdvisor | Forum
- **Age:** <X.X> hours ago
- **Intent Score:** <score> (`<intent_categories>`)
- **Direct URL:** <url>
- **Matched Trail / Page:** `<suggested_path>` (<Trail Name> — status: `<route_status>`)
- **Hiker's Core Bottleneck:** <1–2 sentence summary of what they are stuck on>

### Ready-to-Copy Draft Reply
> <90% complete, value-first answer directly addressing their question, plus 10% natural link to the matching trail/guide page. Zero private vendor info.>

---
```
