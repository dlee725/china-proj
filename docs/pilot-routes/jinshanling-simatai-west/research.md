# Pilot Route Research Dossier: Jinshanling Great Wall (`jinshanling-simatai-west`)

- **Trail Name (EN / ZH):** Jinshanling Great Wall — Officially Open Restored Section (Zhuanduokou to East Five-Window Tower) / 金山岭长城官方开放段（砖垛口至东五眼楼）
- **Region / Province:** Luanping County, Chengde, Hebei (Beijing Northeast Border, ~130 km from Beijing) / 河北省承德市滦平县巴克什营镇（京冀交界）
- **Audit Date:** 2026-12-05
- **Compliance Audit Verdict:** **CONDITIONAL PASS** (Official Jinshanling Scenic Area between Taochunkou/Zhuanduokou and East Five-Window Tower = `open`; **Simatai West cross-over past East Five-Window Tower = `closed_permanent`** and **unrestored Wild Great Wall / 野长城 toward Gubeikou = `wild_unrestored` — STRICTLY EXCLUDED per `compliance-safety.md`**).

---

## 1. Verified 2026 Legal & Seasonal Status (`route-compliance-audit`)

### Officially Open / Publishable Segments
| Segment (EN / ZH) | Proposed `route_status` | Publishable? | 2026 Operational & Legal Notes |
| :--- | :--- | :--- | :--- |
| **Jinshanling Core Wall (Zhuanduokou → Shalingkou → General's Tower → Big/Small Jinshan Towers → Houchuankou → East Five-Window Tower)** (金山岭核心开放段：砖垛口→沙岭口→将军楼→大小金山楼→后川口→东五眼楼) | `open` | **YES** | Officially managed 5A scenic area open year-round. Peak ticket (Apr 1–Oct 31): ¥65 RMB; Off-season (Nov 1–Mar 31): ¥55 RMB. Physical passport required for real-name entry. Optional park shuttle ¥10/way; cableway ¥40/way (¥60 round-trip). |
| **Main Gate / East Gate Park Access Paths** (正门/东门登山步道与摆渡通道) | `open` | **YES** | Main Gate opens ~04:00–04:30 in peak season (sunrise access; ticket sales stop 17:00, close 18:30); East Gate opens 08:00 (last entry 16:00); East Five-Window Tower gate closes ~17:00. |

### Strictly Closed / Banned Sub-Trails (HARD FAIL — DO NOT PUBLISH)
| Sub-Trail (EN / ZH) | Status | Reason & Enforcement |
| :--- | :--- | :--- |
| **Jinshanling → Simatai West Through-Hike** (东五眼楼翻越至司马台西段) | `closed_permanent` | Permanently fenced/blocked at the provincial border tower between Jinshanling (Hebei) and Simatai (Beijing / Gubei Water Town). Cross-over is prohibited. **Hikers must turn back or descend at East Five-Window Tower / East Gate.** |
| **Unrestored Wild Great Wall West toward Gubeikou** (金山岭以西至古北口未开放野长城) | `wild_unrestored` | Unrestored cultural relic zone; climbing closed/wild Great Wall sections is strictly illegal under Great Wall Protection Regulations (长城保护条例), actively monitored by cameras and rangers with fines. **Never publish.** |
| **Other Wild Wall Sections (Jiankou, Mutianyu Wild Extensions, etc.)** (箭扣等未开放野长城) | `wild_unrestored` | Explicitly prohibited by platform core invariant #5. |

### Seasonal Calendar & Transit Notes
- **Best Seasons:** April–May (apricot blossoms), September–October (autumn foliage & crisp air).
- **Winter (November–March):** Open year-round with dramatic snow views and very few crowds, **but direct Beijing tourist shuttles often suspend in off-season** — private car/driver or pre-booked tour shuttle is required.

---

## 2. Stage-by-Stage Breakdown (Officially Open Section Only)

| Stage # | Stage Name (EN / ZH) | Start → End | Distance | Elev Gain / Loss | Altitude Ceiling | Walking Hours | Notes |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1 (Classic Half-Day Ridge Walk)** | **Main Gate / Zhuanduokou to East Five-Window Tower & East Gate** (砖垛口至东五眼楼出东门) | Main Gate (正门) → Zhuanduokou (砖垛口) → Shalingkou (沙岭口) → General's Tower (将军楼) → Big/Small Jinshan Towers (大小金山楼) → Houchuankou (后川口) → East Five-Window Tower (东五眼楼) → East Gate (东门) | 6.8 km | +430 m / -410 m | **680 m** | 3.0–4.0 h | Iconic Ming-dynasty watchtower sequence. Ends legally at East Five-Window Tower (do NOT cross fence toward Simatai West) and descends to East Gate. |
| **1B (Loop Alternative via Cableway)** | **Main Gate → Shalingkou → Houchuankou → Cableway Descent** (正门经沙岭口至小金山索道环线) | Main Gate → Zhuanduokou → Shalingkou → Big/Small Jinshan Towers → Xiaojinshan Cableway (小金山索道) → Main Gate | 5.2 km | +340 m / -190 m | 650 m | 2.5–3.0 h | Best if returning directly to Main Gate parking/shuttle bus without transferring between East Gate and Main Gate. |

---

## 3. POIs, Trailheads, Gates, Resupply, Bailouts & Transit (WGS-84)

> **CRS Note:** Coordinates below are approximate **WGS-84 (`EPSG:4326`)** reference positions and MUST be audited against verified GPX tracks before setting `source_crs_audited = true`.

| Category | Name (EN) | Exact Simplified Chinese (汉字) | Approx. WGS-84 (`lat, lng`) | Elev (m) | Operational Role |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `bus_stop` | Beijing Dongzhimen / Wangjing West Shuttle Hubs | 北京东直门外斜街45号 / 望京西枢纽站 | `39.9415, 116.4342` / `39.9958, 116.4478` | 45 | Seasonal weekend/holiday direct tourist buses (~08:00 out, ~16:00 return, ~¥50/way; verify off-season suspension). |
| `ticket_office` | Jinshanling Main Gate Visitor Center | 金山岭长城景区正门游客中心 | `40.6745, 117.2412` | 380 | Main ticket & passport check, luggage storage, park shuttle (¥10) to inner trailhead. |
| `trailhead` | Zhuanduokou Pass (Wall Entry) | 砖垛口登城口 | `40.6798, 117.2425` | 540 | Primary walk-up entry onto the restored Great Wall. |
| `emergency_exit` | Shalingkou Pass (Midpoint Bailout) | 沙岭口 | `40.6814, 117.2496` | 560 | Midpoint descent path back to Main Gate; water/snack vendors nearby. |
| `viewpoint` | General's Tower (Jiangjunlou) | 将军楼 | `40.6826, 117.2535` | 610 | Landmark Ming watchtower and photography vantage point. |
| `cable_car` | Xiaojinshan Cableway Upper Station | 小金山索道上站 | `40.6845, 117.2624` | 640 | Rapid descent/bailout back to Main Gate area (¥40 one-way). |
| `emergency_exit` | Houchuankou Pass (Bailout) | 后川口 | `40.6861, 117.2712` | 580 | Official paved exit path down toward parking / park road. |
| `checkpoint` | East Five-Window Tower (Legal Turnaround / Boundary) | 东五眼楼（开放终点/严禁翻越） | `40.6892, 117.2838` | 680 | **Hard eastern legal boundary of Jinshanling.** Simatai West beyond this tower is permanently fenced/closed. |
| `ticket_office` | Jinshanling East Gate | 金山岭长城东门 | `40.6820, 117.2895` | 410 | Legal eastern exit; arrange driver pickup here or park shuttle back to Main Gate (closes 16:00 for entry). |

---

## 4. Foreigner-Friendly Lodging Table

> **Day Trip vs. Overnight:** Most international hikers visit Jinshanling as a **full-day trip from Beijing** (~2 h drive each way via G45 Jingcheng Expressway, Pianqiao Exit / 偏桥出口). For sunrise photography, stay overnight near the Main Gate.

| Lodging (EN / ZH) | Location | Accepts Foreigners? | Booking Channel | 24h Police Registration Support | Luggage Storage | Notes |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **Jinshanling Great Wall Hotel** (金山岭长城大酒店) | Steps from Main Gate Visitor Center | **Yes** (Verify live) | Trip.com / Direct | **Yes** (Full hotel front desk) | **Yes** | Most convenient foreigner-ready hotel for 04:30 sunrise entry. |
| **Jinshanling Courtyard / Boutique Guesthouses** (金山岭长城脚下涉外民宿，如山居/悦苑等) | Bakeshiying Town (near Main Gate) | Select properties (Verify per listing) | Trip.com ("Accepts Foreigners" filter) | Standard front desk scan (confirm late arrival) | Yes | Always confirm foreign-passport acceptance before booking small rural inns in Hebei. |
| **Beijing Dongzhimen / Chaoyang Hotels** (北京市区东直门/朝阳涉外酒店) | Beijing City (Gateway) | **Yes** | Trip.com / Booking.com | **Yes** (24h) | **Yes** | Best base for a day trip with pre-booked private driver or weekend shuttle. |

---

## 5. Vendor Outreach Draft (`vendor-outreach-draft`)

> **Human Review Required:** Draft only — do not send automatically.

### Simplified Chinese (WeChat / Phone Draft — Jinshanling Scenic Office & Main Gate Hotels)
> 您好！我们正在为国际自助徒步游客整理金山岭长城官方开放段的英文攻略，希望核实以下信息：
> 1. 贵酒店目前是否支持**外籍游客持护照办理24小时入住登记**？通过 **Trip.com** 预订是否最便捷？
> 2. 请问金山岭长城当前淡旺季开放时间（特别是正门日出入园时间与东门最晚入园/下撤时间）是否有调整？
> 3. 从北京**东直门**或**望京西**出发的景区直通车目前在工作日及冬季是否停运？是否有官方推荐的接驳或包车联系方式？
> 4. 确认一下：目前官方合法开放游览终点仍为**东五眼楼**（不向司马台西段及西侧野长城穿越），东门与正门之间是否提供景区摆渡车？
>
> 非常感谢您的协助！

### English Mirror (Internal Review)
> Hello! We are compiling an English self-guided hiking guide for the officially open section of Jinshanling Great Wall and would like to confirm:
> 1. Does your hotel currently support **24-hour foreign passport registration**, and is **Trip.com** the easiest booking channel?
> 2. Have there been any recent changes to peak/off-season opening hours (especially Main Gate sunrise entry and East Gate last exit)?
> 3. Are the direct Beijing tourist buses from **Dongzhimen** or **Wangjing West** currently suspended on weekdays or during winter?
> 4. Confirming that the legal eastern boundary remains **East Five-Window Tower** (with no crossing to Simatai West or unrestored wild wall) — is there an internal shuttle between East Gate and Main Gate?
>
> Thank you very much!

### Schema Fields to Update Upon Reply
- `lodging.accepts_foreigners`, `lodging.accepts_foreigners_verified_at`, `permits_and_alerts.last_verified_at`, `pois.notes_en`, `pois.notes_zh`

---

## 6. Route-Specific Bilingual Communication Cards (`generate-bilingual-card`)

### Card 1 — Taxi / Private Driver Drop-off & Pickup (`taxi_transfer`)
- **Title (EN / ZH):** Main Gate Drop-off & East Gate Pickup / 正门送达与东门接站
- **Phrase (ZH):** 您好，请先送我到**金山岭长城正门游客中心**。我计划从砖垛口上长城，走到**东五眼楼**后从**东门**下山（不翻越未开放路段）。下午请您在**金山岭长城东门停车场**接我返回北京，谢谢！
- **Pinyin:** Nín hǎo, qǐng xiān sòng wǒ dào Jīnshānlǐng Chángchéng Zhèngmén Yóukè Zhōngxīn. Wǒ jìhuà cóng Zhuānduòkǒu shàng Chángchéng, zǒudào Dōng Wǔyǎnlóu hòu cóng Dōngmén xiàshān (bù fānyuè wèi kāifàng lùduàn). Xiàwǔ qǐng nín zài Jīnshānlǐng Chángchéng Dōngmén tíngchēchǎng jiē wǒ fǎnhuí Běijīng, xièxie!
- **Phrase (EN):** Hello, please drop me off at the Jinshanling Great Wall Main Gate Visitor Center. I plan to hike from Zhuanduokou to East Five-Window Tower and exit at the East Gate (staying strictly on open sections). Please pick me up at the East Gate Parking Lot this afternoon to return to Beijing. Thank you!

### Card 2 — Ticket Window (`ticket_purchase`)
- **Title (EN / ZH):** Real-Name Passport Ticket & Shuttle / 持护照购票及摆渡车
- **Phrase (ZH):** 您好，我是外籍游客，这是我的护照。我要买一张**金山岭长城门票**和一张到检票口的**单程摆渡车票**。请问东门和东五眼楼今天几点关门？
- **Pinyin:** Nín hǎo, wǒ shì wàijí yóukè, zhè shì wǒ de hùzhào. Wǒ yào mǎi yī zhāng Jīnshānlǐng Chángchéng ménpiào hé yī zhāng dào jiǎnpiàokǒu de dānchéng bǎidùchē piào. Qǐngwèn Dōngmén hé Dōng Wǔyǎnlóu jīntiān jǐdiǎn guānmén?
- **Phrase (EN):** Hello, I am an international visitor and here is my passport. I would like one Jinshanling Great Wall ticket and a one-way park shuttle ticket to the inner gate. What time do the East Gate and East Five-Window Tower close today?

### Card 3 — Dietary / Allergies (`dietary`)
- **Title (EN / ZH):** Food Allergy Alert (Nuts / Sesame / Vegetarian) / 食物过敏提示
- **Phrase (ZH):** 您好，我对**花生、核桃等坚果以及芝麻严重过敏**。请不要放花生油、麻酱或坚果，帮我做一份不辣的简餐，非常感谢！
- **Pinyin:** Nín hǎo, wǒ duì huāshēng, hétáo děng jiānguǒ yǐjí zhīma yánzhòng guòmǐn. Qǐng bùyào fàng huāshēngyóu, májiàng huò jiānguǒ, bāng wǒ zuò yī fèn bù là de jiǎncān, fēicháng gǎnxiè!
- **Phrase (EN):** Hello, I have a severe allergy to peanuts, walnuts/tree nuts, and sesame. Please do not use peanut oil, sesame paste, or nuts, and prepare a simple non-spicy meal. Thank you!

### Card 4 — Emergency / Wall Bailout (`emergency`)
- **Title (EN / ZH):** Injury on the Wall & Bailout Help / 长城步道受伤与紧急下撤求助
- **Phrase (ZH):** 紧急求助：我在金山岭长城步道（附近敌楼名称请看定位）扭伤/中暑/身体不适，需要景区工作人员协助从最近的出口（沙岭口、小金山索道或后川口）下撤，必要时请拨打 120。
- **Pinyin:** Jǐnjí qiúzhù: Wǒ zài Jīnshānlǐng Chángchéng bùdào niǔshāng / zhòngshǔ / shēntǐ bùshì, xūyào jǐngqū gōngzuò rényuán xiézhù cóng zuìjìn de chūkǒu (Shālǐngkǒu, Xiǎojīnshān Suǒdào huò Hòuchuānkǒu) xiàchè, bìyào shí qǐng bōdǎ 120.
- **Phrase (EN):** Emergency: I have sprained my ankle / have heatstroke / feel unwell on the Jinshanling Great Wall trail. I need scenic area staff assistance to descend via the nearest exit (Shalingkou, Xiaojinshan Cableway, or Houchuankou), or call 120 if needed.
