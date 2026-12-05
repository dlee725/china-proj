# Master Checklist: Missing Inputs & Live Verification (`MISSING_INPUTS.md`)

**Last Updated:** 2026-12-05  
**Scope:** Pilot routes 1–4 (`tiger-leaping-gorge`, `yubeng-village`, `huangshan`, `jinshanling-simatai-west`)

Before any pilot trail can be marked `source_crs_audited = true` and promoted to production, drop the required GPX files into each route folder and confirm the live operational details below.

---

## 1. Required `.gpx` Files to Download & Drop In

> **Strict CRS Gate (`gpx-ingest-convert`):** If a downloaded GPX originates from a Chinese app (e.g., 2bulu / 两步路, Foooooot / 六只脚), **do NOT persist it raw**. Run our `gpx-ingest-convert` skill to detect GCJ-02/BD-09 drift, convert to strict **WGS-84 (`EPSG:4326`)**, verify against satellite imagery, and strip any forbidden closed/wild spurs before ingestion.

### 1.1 `docs/pilot-routes/tiger-leaping-gorge/`
- [ ] `tlg-stage-0-upper-gorge-viewpoint.gpx` — Upper Tiger Leaping Gorge Viewpoint Park boardwalk (`open`).
- [ ] `tlg-stage-1-naxi-to-halfway.gpx` — Naxi Family → 28 Bends → Tea Horse → Halfway Guesthouse (`seasonal_open`).
- [ ] `tlg-stage-2-halfway-to-tinas.gpx` — Halfway → Longdong Waterfall → Tina's Guesthouse roadhead (`seasonal_open`).
- **HARD EXCLUSION CHECK:** Verify zero trackpoints descend below Tina's roadhead toward Teacher Zhang's Trail / 168 Sky Ladder / Fadai Rock (中虎跳江边 / 发呆石).

### 1.2 `docs/pilot-routes/yubeng-village/`
- [ ] `yubeng-stage-1-xidang-to-lower-yubeng.gpx` — Xidang Ticket Office → Nanzong Pass → Upper Yubeng → Lower Yubeng (`seasonal_open`).
- [ ] `yubeng-stage-2-sacred-waterfall.gpx` — Lower Yubeng → Sacred Waterfall (神瀑) out-and-back (`seasonal_open`).
- [ ] `yubeng-stage-3-ninong-canyon-exit.gpx` — Lower Yubeng → Ninong Village Parking (`seasonal_open`).
- **HARD EXCLUSION CHECK:** Do **NOT** drop or ingest GPX tracks for **Ice Lake (冰湖)**, **Sacred Lake (神湖)**, or **Nise (尼色)** while classified as undeveloped/restricted in 2026.

### 1.3 `docs/pilot-routes/huangshan/`
- [ ] `huangshan-stage-1a-yungu-foot-ascent.gpx` — Yungu Temple → White Goose Ridge foot trail (`open`).
- [ ] `huangshan-stage-1b-summit-ridge-core.gpx` — White Goose Ridge → Shixin Peak → Beihai → Cloud Dispelling Pavilion → Bright Summit (`open`).
- [ ] `huangshan-stage-1c-west-sea-canyon-seasonal.gpx` — Cloud Dispelling Pavilion → 1st/2nd Rings → West Sea Floor (`seasonal_open`, **gated OFF Dec 1–Mar**).
- [ ] `huangshan-stage-2-bright-summit-to-yuping-ciguangge.gpx` — Bright Summit → AoYu Peak → Welcoming Pine → Yuping / Ciguangge (`open`, bypassing Lotus Peak).
- [ ] `huangshan-east-gate-donghai-connector.gpx` — East Gate / East Sea Cableway → White Goose Ridge (`open`).
- **HARD EXCLUSION CHECK:** Ensure Lotus Peak (莲花峰, closed for rotation) is excluded, and West Sea Canyon + Tiandu Peak carry active winter closure dates (`Dec 1 – late Mar`).

### 1.4 `docs/pilot-routes/jinshanling-simatai-west/`
- [ ] `jinshanling-stage-1-main-gate-to-east-five-window-east-gate.gpx` — Main Gate → Zhuanduokou → Shalingkou → General's Tower → Big/Small Jinshan Towers → Houchuankou → East Five-Window Tower → East Gate (`open`).
- [ ] `jinshanling-stage-1b-cableway-loop.gpx` — Main Gate → Zhuanduokou → Shalingkou → Xiaojinshan Cableway → Main Gate (`open`).
- **HARD EXCLUSION CHECK:** Verify the track terminates strictly at **East Five-Window Tower (东五眼楼)** and never crosses the blocked fence into **Simatai West (司马台西段)** or west into **Gubeikou Wild Great Wall (古北口野长城)**.

---

## 2. Unverified Live Details to Confirm on Return

### `tiger-leaping-gorge`
- [ ] **Private WeChat IDs & 24h Check-in:** Obtain verified WeChat handles and late-arrival passport-scan policies for **Naxi Family (纳西雅阁)**, **Tea Horse (茶马客栈)**, **Halfway (中途客栈)**, and **Tina's (张老师客栈)** using the draft in `research.md`.
- [ ] **Afternoon Bus Schedule from Tina's:** Confirm exact 2026 afternoon departure times and ticket prices for direct buses/vans from Tina's Guesthouse to Lijiang and Shangri-La (historically ~15:30).
- [ ] **Luggage Forwarding Pricing:** Confirm current per-bag rates between Qiaotou/Naxi Family, Halfway, and Tina's.
- [ ] **High Trail Official Notice Check:** Re-verify whether Shangri-La Culture & Tourism Bureau has issued any new seasonal notice restricting the High Trail ridge itself during monsoon months.

### `yubeng-village`
- [ ] **Verified Foreigner-Accepting Inns:** Send the WeChat outreach draft to confirm at least **2 Upper Yubeng** and **2 Lower Yubeng** properties with active police passport-registration systems and collect their exact `contact_info` and Trip.com URLs.
- [ ] **Xidang Official Shuttle Timetable & Fares:** Confirm live 2026 operating hours (approx. 07:00–18:30) and exact fares (approx. ¥117 Nanzong / ¥167 Upper / ¥198 Lower) + luggage storage desk hours at Xidang.
- [ ] **Ninong Exit Pickup Contacts:** Verify reliable licensed driver/WeChat contact for Ninong Village Parking → Feilai Temple / Deqin transfers.
- [ ] **Ice Lake Reclassification Watch:** Re-check Deqin County announcements before peak spring/autumn 2027 to see if Ice Lake (冰湖) remains restricted.

### `huangshan`
- [ ] **Foreign Passport Booking UX on WeChat Mini-Program:** Test whether non-Chinese phone numbers can complete `黄山旅游官方平台` timed-entry and Tiandu Peak reservations directly, or whether international hikers should default to Trip.com for base entry.
- [ ] **Exact Spring 2027 Reopening Dates:** Confirm exact reopening date (typically late March / early April) for **West Sea Grand Canyon** and **Tiandu Peak** to update `permits_and_alerts.effective_to`.
- [ ] **Winter Wing Operations:** Confirm which summit hotels (Baiyun, Beihai, Xihai, Shilin) have all wings open vs. undergoing winter maintenance.

### `jinshanling-simatai-west`
- [ ] **Beijing Direct Shuttle Live Schedule:** Confirm exact 2026/2027 operating days (weekends-only vs. daily in peak season, winter suspension dates) and pickup addresses at **Dongzhimen (东直门)** and **Wangjing West (望京西)**.
- [ ] **East Gate ↔ Main Gate Park Shuttle:** Verify whether an internal scenic shuttle runs between East Gate and Main Gate for solo hikers without a private car, and its last departure time.
- [ ] **Main Gate Hotel WeChat & Sunrise Check-in:** Confirm **Jinshanling Great Wall Hotel (金山岭长城大酒店)** 24h foreign-passport check-in and earliest 04:30 gate access procedure.
