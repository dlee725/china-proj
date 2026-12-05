# Pilot Route Research Dossier: Tiger Leaping Gorge (`tiger-leaping-gorge`)

- **Trail Name (EN / ZH):** Tiger Leaping Gorge — Upper Gorge Viewpoint Park & High Trail / 虎跳峡（上虎跳景区与高路徒步）
- **Region / Province:** Shangri-La, Diqing Tibetan Autonomous Prefecture & Lijiang, Yunnan / 云南省迪庆藏族自治州香格里拉市（毗邻丽江市）
- **Audit Date:** 2026-12-05
- **Compliance Audit Verdict:** **CONDITIONAL PASS** (Upper Gorge Viewpoint Park = `open`; High Trail ridge = `seasonal_open` subject to rainy-season rockfall/landslide advisories; **Middle Gorge river-descent ladders & Fadai Rock = `closed_permanent` / `wild_unrestored` — STRICTLY EXCLUDED from all GPX tracks and maps**).

---

## 1. Verified 2026 Legal & Seasonal Status (`route-compliance-audit`)

### Officially Open / Publishable Segments
| Segment (EN / ZH) | Proposed `route_status` | Publishable? | 2026 Operational & Legal Notes |
| :--- | :--- | :--- | :--- |
| **Upper Tiger Leaping Gorge Viewpoint Park** (上虎跳峡景区) | `open` | **YES** | Fully developed scenic area with boardwalks, escalators (optional), and viewing platforms on the Shangri-La side. Official ticket ~¥45 RMB; physical passport required at Qiaotou gate. |
| **Tiger Leaping Gorge High Trail** (虎跳峡高路徒步: 桥头/纳西雅阁 → 28道拐 → 茶马客栈 → 中途客栈 → 张老师客栈) | `seasonal_open` | **YES** (with weather/rockfall advisory) | Established village-to-village high trail with yellow trail markers, 5G coverage, and operating guesthouses. Subject to dynamic weather closures during heavy summer rain (Jun–Sep) due to rockfall/landslide risk. Hikers must stay strictly on the upper ridge path and terminate at Tina's / Tian Ti Guesthouse roadhead. |

### Strictly Closed / Banned Sub-Trails (HARD FAIL — DO NOT PUBLISH)
| Sub-Trail (EN / ZH) | Status | Reason & Enforcement |
| :--- | :--- | :--- |
| **Middle Gorge River Descent — Teacher Zhang's Trail / Sky Ladder / One-Line Sky / Fadai Rock** (中虎跳江边下切小路：张老师小道、168勇者天梯、一线天、发呆石/发疯石) | `closed_permanent` / `wild_unrestored` | Officially banned by Shangri-La Culture & Tourism Bureau and scenic area notices (physical fencing & guards enforced since April 2025). Undeveloped area with severe rockfall and cliff-fall hazards. **Never generate GPX tracks, POIs, or directions descending to the river.** |
| **Lower Gorge Unmaintained River Paths** (下虎跳未开发江边野路) | `wild_unrestored` | Undeveloped, unmaintained, no official rescue infrastructure. Strictly excluded. |

### Seasonal Calendar & Blocking Hazards
- **Best Seasons:** March–May (spring wildflowers, dry trail) and October–November (crisp visibility of Jade Dragon & Haba Snow Mountains).
- **Monsoon / Rockfall Window (June–September):** High risk of mudslides and rockfalls along the canyon road and exposed high-trail ledges (especially between Halfway and Tina's near Longdong Waterfall). Requires active `weather_hazard` alert monitoring.
- **Winter (December–February):** Generally dry and hikeable with cold nights (0–5°C); occasional frost/ice at the 28 Bends pass (2,670 m).

---

## 2. Stage-by-Stage Breakdown

| Stage # | Stage Name (EN / ZH) | Start → End | Distance | Elev Gain / Loss | Altitude Ceiling | Walking Hours | Notes |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **0 (Optional)** | **Upper Gorge Viewpoint Park** (上虎跳景区观景步道) | Upper Gorge Ticket Gate → Tiger Leaping Rock Platform (Out & Back) | 2.5 km | +180 m / -180 m | 1,880 m | 1.0–1.5 h | Paved steps & boardwalk; ideal add-on before starting or after finishing the High Trail. |
| **1A (Optional Approach)** | **Qiaotou to Naxi Family** (桥头镇至纳西雅阁) | Tiger Leaping Gorge Town (Qiaotou) → Naxi Family Guesthouse | 6.5 km | +360 m / -100 m | 2,160 m | 2.0–2.5 h | Road/village approach; most hikers take a ¥30–50/person van directly to Naxi Family to save knees for 28 Bends. |
| **1** | **Naxi Family to Halfway Guesthouse** (纳西雅阁至中途客栈) | Naxi Family (纳西雅阁) → 28 Bends Pass (28道拐垭口) → Tea Horse (茶马客栈) → Halfway (中途客栈) | 13.5 km | +820 m / -410 m | **2,670 m** | 5.5–6.5 h | Core Day 1 trek. Steep 28 Bends climb (+600 m), then scenic undulating ridge traverse past Tea Horse to Halfway. |
| **2** | **Halfway Guesthouse to Tina's Guesthouse** (中途客栈至张老师客栈) | Halfway (中途客栈) → Longdong Waterfall (龙洞瀑布) → Tina's Guesthouse (张老师客栈) | 6.0 km | +120 m / -420 m | 2,360 m | 2.0–2.5 h | Dramatic cliffside traverse crossing waterfall streams; descends to the canyon highway at Tina's. **Stop at Tina's roadhead — do NOT descend to Middle Gorge river.** |

- **Total Classic 2-Day High Trail (Naxi Family → Tina's):** ~19.5 km | +940 m / -830 m | Max Elevation: 2,670 m | 7.5–9.0 hours walking.

---

## 3. POIs, Trailheads, Gates, Resupply, Bailouts & Transit (WGS-84)

> **CRS Note:** Coordinates below are approximate **WGS-84 (`EPSG:4326`)** reference positions for planning and MUST be cross-checked against audited GPX tracks before setting `source_crs_audited = true`.

| Category | Name (EN) | Exact Simplified Chinese (汉字) | Approx. WGS-84 (`lat, lng`) | Elev (m) | Operational Role |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `bus_stop` | Tiger Leaping Gorge High-Speed Rail Station | 虎跳峡站 | `27.1450, 100.0185` | 1,820 | Rail gateway on Lijiang–Shangri-La line; shuttle/taxi to Qiaotou (~25 min). |
| `ticket_office` | Qiaotou / Tiger Leaping Gorge Scenic Gate | 虎跳峡景区售票处（桥头镇） | `27.1845, 100.0612` | 1,850 | Ticket check (~¥45 RMB), luggage storage hub, shared vans to Naxi Family. |
| `viewpoint` | Upper Tiger Leaping Gorge Viewing Platform | 上虎跳观景台（虎跳石） | `27.1892, 100.1194` | 1,810 | Officially open river-level boardwalk viewpoint. |
| `trailhead` | Naxi Family Guesthouse Trailhead | 纳西雅阁徒步起点 | `27.1932, 100.0751` | 2,060 | Primary High Trail start; meals, bottled water, last road access before 28 Bends. |
| `viewpoint` | 28 Bends Summit Pass | 二十八道拐垭口观景台 | `27.2064, 100.0972` | 2,670 | Highest point on the High Trail; small seasonal snack/water stalls. |
| `supply_shop` | Tea Horse Guesthouse (Resupply & Bailout) | 茶马客栈 | `27.2114, 100.1088` | 2,360 | Hot meals, water, overnight rooms; **road bailout** possible by local vehicle down to highway. |
| `supply_shop` | Halfway Guesthouse (Bendiwan Village) | 中途客栈（本地湾村） | `27.2248, 100.1294` | 2,340 | Main overnight stop, water/food, **road bailout** available via village road to highway. |
| `water_source` | Longdong / Guanyin Waterfall Crossing | 龙洞瀑布 / 观音瀑布 | `27.2315, 100.1380` | 2,260 | Scenic waterfall crossing (slippery in rain; filter/treat if drinking, better to carry from Halfway). |
| `emergency_exit` | Tina's Guesthouse Roadhead & Bus Stop | 张老师客栈（公路终点及乘车点） | `27.2368, 100.1456` | 2,020 | High Trail terminus; luggage pickup, lunch, afternoon shared vans/buses to Lijiang (~15:30) and Shangri-La (~15:30). |

---

## 4. Foreigner-Friendly Lodging Table

| Lodging (EN / ZH) | Stage / Village | Accepts Foreigners? | Booking Channel | 24h Police Registration Support | Luggage Storage / Forwarding | Notes |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| **Naxi Family Guesthouse** (纳西雅阁) | Stage 1 Start (Qiaotou Ridge) | Yes (Verify live) | Trip.com / WeChat direct | Standard daytime/evening passport scan (confirm late arrival) | Yes — forwards bags to Tina's (~¥20–30/bag) | Popular lunch & start stop; basic/midrange rooms. |
| **Tea Horse Guesthouse** (茶马客栈) | Stage 1 Midpoint (Chama) | Yes (Trip.com listed) | Trip.com / Direct WeChat | Standard passport scan on check-in | Yes — storage & forwarding available | Quieter alternative to Halfway with terrace views. |
| **Halfway Guesthouse** (中途客栈) | Stage 1 End (Bendiwan Village) | Yes (Trip.com listed) | Trip.com / Direct WeChat | Standard passport scan on check-in (confirm 24h front desk) | Yes — storage & onward forwarding to Tina's | Books out weeks ahead in peak season (Apr–May, Oct). |
| **Come Inn / Bendiwan Boutique Stays** (本地湾村周边涉外民宿) | Stage 1 End (Bendiwan Village) | Select properties (Verify per listing) | Trip.com ("Accepts Foreigners" filter) | Varies by homestay — verify before booking | Usually yes via front desk | Modern backup options when Halfway is full. |
| **Tina's Guesthouse** (张老师客栈) | Stage 2 End (Highway) | Yes (Verify live) | Trip.com / Direct WeChat | Standard passport scan on check-in | Yes — main luggage pickup/storage hub (~¥5–10/bag) | Primary afternoon transit hub back to Lijiang/Shangri-La. |

---

## 5. Vendor Outreach Draft (`vendor-outreach-draft`)

> **Human Review Required:** Draft only — do not send automatically.

### Simplified Chinese (WeChat Primary Draft — Guesthouses: Naxi Family / Tea Horse / Halfway / Tina's)
> 您好！我们正在为国际自助徒步游客整理虎跳峡高路徒步的英文实用攻略，希望向贵客栈核实以下信息，方便如实推荐给外籍徒步客人：
> 1. 目前贵客栈是否支持**外籍游客持护照入住**并办理涉外住宿登记？如客人晚上较晚抵达，是否支持24小时办理登记？
> 2. 外籍客人目前最方便的预订渠道是 **Trip.com** 还是直接通过微信预订？
> 3. 请问目前标准间/大床房的淡旺季大致价格区间是多少？
> 4. 是否提供**大件行李寄存**，以及从纳西雅阁/桥头托运至中途客栈或张老师客栈的服务和参考费用？
> 5. 近期高路徒步（纳西雅阁至张老师客栈段）是否正常开放通行？
>
> 非常感谢您的协助！回复数字即可，祝生意兴隆！

### English Mirror (Internal Review)
> Hello! We are compiling an English self-guided hiking guide for international hikers walking the Tiger Leaping Gorge High Trail, and would like to verify a few details so we can accurately recommend your guesthouse:
> 1. Do you currently accept **foreign passport holders** with official police registration? If hikers arrive late in the evening, is 24-hour registration supported?
> 2. Is **Trip.com** or direct WeChat booking preferred for international guests?
> 3. What is your approximate low- and peak-season price range for standard/double rooms?
> 4. Do you offer **luggage storage** and baggage forwarding between Qiaotou/Naxi Family, Halfway, and Tina's (and approximate cost)?
> 5. Is the High Trail (Naxi Family to Tina's) currently open as normal?
>
> Thank you very much for your help!

### Schema Fields to Update Upon Reply
- `lodging.accepts_foreigners`, `lodging.accepts_foreigners_verified_at`, `lodging.booking_channel`, `lodging.price_tier`, `lodging.contact_info`, `lodging.notes_en`, `lodging.notes_zh`

---

## 6. Route-Specific Bilingual Communication Cards (`generate-bilingual-card`)

### Card 1 — Taxi / Van Drop-off (`taxi_transfer`)
- **Title (EN / ZH):** Drive to Naxi Family Trailhead / 前往纳西雅阁徒步起点
- **Phrase (ZH):** 您好，请送我去虎跳峡高路徒步起点的**纳西雅阁**。请问车费一共多少钱？另外可以把我的大行李托运到**张老师客栈**吗？
- **Pinyin:** Nín hǎo, qǐng sòng wǒ qù Hǔtiàoxiá gāolù túbù qǐdiǎn de Nàxī Yǎgé. Qǐngwèn chēfèi yīgòng duōshao qián? Lìngwài kěyǐ bǎ wǒ de dà xíngli tuōyùn dào Zhāng Lǎoshī Kèzhàn ma?
- **Phrase (EN):** Hello, please take me to Naxi Family Guesthouse (the Tiger Leaping Gorge High Trail trailhead). How much is the total fare? Also, can my large suitcase be forwarded to Tina's Guesthouse?

### Card 2 — Ticket Window (`ticket_purchase`)
- **Title (EN / ZH):** Buy Scenic Ticket with Foreign Passport / 持外籍护照购买景区门票
- **Phrase (ZH):** 您好，我要买一张虎跳峡景区门票，计划走高路徒步（不上未开放区域）。这是我的护照，请问支持支付宝或微信支付吗？
- **Pinyin:** Nín hǎo, wǒ yào mǎi yī zhāng Hǔtiàoxiá jǐngqū ménpiào, jìhuà zǒu gāolù túbù (bù shàng wèi kāifàng qūyù). Zhè shì wǒ de hùzhào, qǐngwèn zhīchí Zhīfùbǎo huò Wēixìn zhīfù ma?
- **Phrase (EN):** Hello, I would like to buy one Tiger Leaping Gorge scenic area ticket for the High Trail (staying on open trails only). Here is my passport. Do you accept Alipay or WeChat Pay?

### Card 3 — Dietary / Allergies (`dietary`)
- **Title (EN / ZH):** Food Allergy Alert (Peanuts / Nuts / Vegetarian) / 食物过敏提示
- **Phrase (ZH):** 您好，我对**花生和坚果严重过敏**（请不要放花生油、花生碎或坚果）。如果可以，请帮我做不辣的素菜，非常感谢！
- **Pinyin:** Nín hǎo, wǒ duì huāshēng hé jiānguǒ yánzhòng guòmǐn (qǐng bùyào fàng huāshēngyóu, huāshēngsuì huò jiānguǒ). Rúguǒ kěyǐ, qǐng bāng wǒ zuò bù là de sùcài, fēicháng gǎnxiè!
- **Phrase (EN):** Hello, I have a severe peanut and tree-nut allergy (please no peanut oil, crushed peanuts, or nuts). If possible, please prepare a non-spicy vegetarian dish. Thank you!

### Card 4 — Emergency / Bailout (`emergency`)
- **Title (EN / ZH):** Trail Emergency & Road Evacuation / 徒步紧急求助与下撤
- **Phrase (ZH):** 紧急求助：我在虎跳峡高路徒步途中受伤/身体不适，需要联系最近的客栈或车辆下撤至公路，必要时请协助拨打 120（急救）或 110（报警）。
- **Pinyin:** Jǐnjí qiúzhù: Wǒ zài Hǔtiàoxiá gāolù túbù túzhōng shòushāng / shēntǐ bùshì, xūyào liánxì zuìjìn de kèzhàn huò chēliàng xiàchè zhì gōnglù, bìyào shí qǐng xiézhù bōdǎ 120 (jíjiù) huò 110 (bàojǐng).
- **Phrase (EN):** Emergency: I am injured or unwell on the Tiger Leaping Gorge High Trail. I need help contacting the nearest guesthouse or vehicle to evacuate to the road, or calling 120 (ambulance) / 110 (police) if needed.
