# Pilot Route Research Dossier: Yubeng Village (`yubeng-village`)

- **Trail Name (EN / ZH):** Yubeng Village & Sacred Waterfall (Xidang / Ninong Access) / 雨崩村与神瀑徒步（西当/尼农进出）
- **Region / Province:** Deqin County, Diqing Tibetan Autonomous Prefecture, Yunnan / 云南省迪庆藏族自治州德钦县云岭乡
- **Audit Date:** 2026-12-05
- **Compliance Audit Verdict:** **CONDITIONAL PASS** (Village access via Xidang shuttle/trail, Ninong Canyon trail, and Sacred Waterfall = `seasonal_open` and publishable; **Ice Lake / 冰湖, Sacred Lake / 神湖, and Nise / 尼色 are officially classified as undeveloped/restricted zones in 2026 and MUST BE EXCLUDED from published GPX tracks and route guides**).

---

## 1. Verified 2026 Legal & Seasonal Status (`route-compliance-audit`)

### Officially Open / Publishable Segments
| Segment (EN / ZH) | Proposed `route_status` | Publishable? | 2026 Operational & Legal Notes |
| :--- | :--- | :--- | :--- |
| **Xidang to Upper/Lower Yubeng Access** (西当至上/下雨崩进村线) | `seasonal_open` | **YES** (with shuttle/landslide alert) | Upgraded scenic minibus shuttle operates Xidang → Nanzong Pass (~¥117), Upper Yubeng (~¥167), Lower Yubeng (~¥198) one-way (approx. 07:00–18:30; private cars/motorcycles banned). Entry ticket / environmental fee ~¥55 RMB (passport required at Xidang gate, closes ~17:00–18:00). |
| **Sacred Waterfall Trail (Shenpu)** (下雨崩至神瀑往返) | `seasonal_open` | **YES** | Officially open year-round pilgrimage route (stone steps & forest path), subject only to temporary suspension during extreme blizzard or mudslide alerts. |
| **Ninong Canyon Trail** (下雨崩至尼农村大峡谷线) | `seasonal_open` | **YES** (with cliff/rain advisory) | Classic ~14 km gorge exit/entry trail along the Lancang/Yubeng River gorge. Serves as the primary backup if Xidang road has landslide closures; narrow cliffside trail requires caution in wet weather. |

### Strictly Restricted / Undeveloped Sub-Trails (HARD FAIL — DO NOT PUBLISH)
| Sub-Trail (EN / ZH) | Status | Reason & Enforcement |
| :--- | :--- | :--- |
| **Ice Lake (Binghu)** (冰湖线 / 笑农大本营) | `closed_temporary` / `wild_unrestored` (2026 undeveloped designation) | Designated by Deqin County / Diqing authorities as an **undeveloped area** where commercial tourism is restricted; frequent winter/spring snowpack and summer landslide closures, with full rescue-cost liability billed to trespassers. **Excluded from published GPX exports until officially upgraded to open scenic status.** |
| **Sacred Lake (Shenhu)** (神湖线) | `wild_unrestored` / `closed_permanent` | >4,700 m unmaintained alpine route; strictly restricted/prohibited for general hikers with severe hypoxia and rescue risks. **Never publish.** |
| **Nise (Nise Village / Glacier / Pass)** (尼色线) | `wild_unrestored` | Officially classified as an undeveloped, restricted zone outside approved visitor trails. **Never publish.** |

### Seasonal Calendar & Blocking Hazards
- **Best Seasons:** May–June (rhododendrons, snow still on Kawagarbo peaks) and October–November (clear autumn skies, golden larch forests).
- **Monsoon (July–August):** Frequent mudslides along Xidang access road and Ninong Gorge; carry rain gear and verify daily road status.
- **Winter (December–March):** Cold (-5°C to 8°C), snow/ice above 3,300 m; microspikes recommended for Sacred Waterfall upper stairs; high-elevation sub-trails closed.
- **Altitude Warning:** Village sits at **3,050–3,200 m**, Sacred Waterfall reaches **3,660 m**, and Nanzong Pass reaches **3,700 m**. Acclimatize 1–2 nights in Shangri-La (3,200 m) or Feilai Temple (3,400 m) first.

---

## 2. Stage-by-Stage Breakdown (Publishable Routes Only)

| Stage # | Stage Name (EN / ZH) | Start → End | Distance | Elev Gain / Loss | Altitude Ceiling | Walking Hours | Notes |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **Xidang to Upper & Lower Yubeng** (西当至上/下雨崩) | Xidang Ticket Gate (西当温泉/售票处) → Nanzong Pass (南宗垭口) → Upper Yubeng (上雨崩) → Lower Yubeng (下雨崩) | 12.0 km (to Upper) / 14.5 km (to Lower) | +1,070 m / -650 m | **3,700 m** | 5.5–7.0 h on foot (or ~45–60 min by official shuttle) | Most hikers now take the official scenic minibus shuttle in via Xidang to save energy for village day hikes. |
| **2** | **Lower Yubeng to Sacred Waterfall (Out & Back)** (下雨崩至神瀑往返) | Lower Yubeng (下雨崩村) → Tea Stall Rest Point (半途茶馆) → Sacred Waterfall (雨崩神瀑) → Lower Yubeng | 12.5 km | +610 m / -610 m | **3,660 m** | 4.5–6.0 h | Core officially open day hike. Well-marked stone & dirt path; walk clockwise around the waterfall per Tibetan custom. |
| **3** | **Lower Yubeng to Ninong Village Exit** (下雨崩至尼农村出村) | Lower Yubeng (下雨崩村) → Ninong Canyon Mid-Station → Ninong Village Parking (尼农村停车场) | 14.0 km | +180 m / -1,150 m | 3,050 m | 4.0–5.0 h | Mostly downhill gorge walk beside turquoise river and dramatic cliff walls. Arrange pickup car at Ninong parking to Feilai Temple / Deqin. |

- **Total Classic 3-Day Publishable Circuit (Shuttle In + Sacred Waterfall + Ninong Out):** ~26.5 km walking | Max Elevation: 3,660 m (3,700 m at Nanzong Pass if shuttling/hiking via Xidang).

---

## 3. POIs, Trailheads, Gates, Resupply, Bailouts & Transit (WGS-84)

> **CRS Note:** Coordinates below are approximate **WGS-84 (`EPSG:4326`)** reference positions and MUST be audited against verified GPX tracks before setting `source_crs_audited = true`.

| Category | Name (EN) | Exact Simplified Chinese (汉字) | Approx. WGS-84 (`lat, lng`) | Elev (m) | Operational Role |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `bus_stop` | Feilai Temple / Deqin Gateway Hub | 飞来寺观景台 / 德钦客运站 | `28.4452, 98.8986` | 3,400 | Acclimatization base; shared vans/taxis to Xidang (~1 h) or Ninong (~45 min). |
| `ticket_office` | Xidang Scenic Ticket Office & Shuttle Hub | 西当景区售票处与接驳车换乘点 | `28.4012, 98.8184` | 2,630 | Official ~¥55 ticket check (passport required), luggage storage, scenic minibus departure. |
| `checkpoint` | Nanzong Pass | 南宗垭口 | `28.3968, 98.7995` | 3,700 | Highest pass on the Xidang access corridor; first panoramic view of Yubeng valley. |
| `supply_shop` | Upper Yubeng Village Center | 上雨崩村 | `28.3982, 98.7890` | 3,180 | Guesthouses, restaurants, oxygen canisters, shuttle drop-off point. |
| `trailhead` | Lower Yubeng Village Center & Sacred Waterfall Trailhead | 下雨崩村（神瀑起点） | `28.3921, 98.7865` | 3,050 | Best base for Sacred Waterfall & Ninong exit; clinics/oxygen, restaurants, shuttle terminus. |
| `water_source` | Sacred Waterfall Midpoint Tea Stall | 神瀑中途休息站（茶馆） | `28.3824, 98.7712` | 3,380 | Seasonal hot water, instant noodles, snacks, shelter (carry cash/Alipay; verify seasonal opening). |
| `viewpoint` | Sacred Waterfall (Shenpu) | 雨崩神瀑 | `28.3749, 98.7582` | 3,660 | Official day-hike turnaround point; sacred Tibetan pilgrimage site. |
| `emergency_exit` | Ninong Village Trailhead & Pickup Lot | 尼农村停车场（尼农出口） | `28.3385, 98.8592` | 2,080 | Exit terminus of Ninong Canyon; pre-arranged vans/taxis to Feilai Temple / Deqin / Shangri-La. |

---

## 4. Foreigner-Friendly Lodging Table

> **CRITICAL FOREIGNER RULE:** Deqin / Meili Snow Mountain is a sensitive prefectural border area. Many small family inns in Yubeng do **not** have active foreign-passport police registration systems. Walk-ins risk refusal; **always pre-book verified properties and confirm via message**.

| Lodging (EN / ZH) | Village | Accepts Foreigners? | Booking Channel | 24h Police Registration Support | Luggage Storage / Forwarding | Notes |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| **Yeyu / Wild & Rain Yubeng Hotels** (野语·雨崩雪山野景酒店 — 上/下雨崩店) | Upper & Lower Yubeng | Yes (Verify live) | Trip.com ("Accepts Foreigners") | Front desk passport scan (confirm late arrival) | Yes — front desk storage; Xidang transfer coordination | Higher-comfort boutique option with heating & snow-mountain views. |
| **Shanzhai / Meili Shanye Boutique Inns** (雨崩精选涉外客栈 — 如远方的家/徒步者之家等) | Lower Yubeng | Select properties only (Verify live) | Trip.com / Direct WeChat | Standard daytime/evening scan (not 24h at small inns) | Yes — store bags at Xidang or hotel while hiking Sacred Waterfall | Lower Yubeng is best positioned for Sacred Waterfall & Ninong exit. |
| **Feilai Temple Gateway Hotels** (飞来寺观景酒店 — 如松赞梅里/观景台周边涉外酒店) | Feilai Temple (Gateway) | Yes (Multiple Trip.com properties) | Trip.com / Direct | Yes at full-service hotels | Yes — leave large suitcases here while hiking Yubeng with a 30L pack | Highly recommended to leave big suitcases at Feilai Temple or Xidang. |

---

## 5. Vendor Outreach Draft (`vendor-outreach-draft`)

> **Human Review Required:** Draft only — do not send automatically.

### Simplified Chinese (WeChat Primary Draft — Yubeng Village Guesthouses & Xidang Shuttle Desk)
> 您好！我们正在为国际自助徒步游客制作梅里雪山雨崩村的合规英文指南，希望向您核实以下最新信息：
> 1. 贵酒店/客栈目前是否具备**涉外接待资质**，支持外籍客人持护照办理公安系统入住登记？如客人傍晚进村，最晚几点可以办理登记？
> 2. 外籍游客目前推荐通过 **Trip.com** 预订还是直接微信预订？
> 3. 请问目前淡旺季房型参考价格区间是多少？房内是否配备地暖或制氧设备？
> 4. 西当进村的**官方接驳中巴车**目前运营时间及最新票价是多少？是否支持在西当寄存大件行李？
> 5. 目前仅确认**神瀑线**和**尼农线**正常开放，冰湖/神湖/尼色线是否仍属于未开放管控区域？
>
> 非常感谢您的支持与回复！

### English Mirror (Internal Review)
> Hello! We are preparing a compliant English self-guided hiking guide for international visitors to Yubeng Village (Meili Snow Mountain) and would appreciate verifying the following live details:
> 1. Does your hotel/guesthouse currently hold **foreign-guest registration capability** to scan and register foreign passports with local police? What is the latest evening check-in time?
> 2. Should international guests book via **Trip.com** or direct WeChat?
> 3. What is your approximate low- and peak-season room rate range, and do rooms include floor heating or oxygen support?
> 4. What are the current operating hours and ticket prices for the **official Xidang scenic minibus**, and is large luggage storage available at Xidang?
> 5. We plan to publish only **Sacred Waterfall** and **Ninong Canyon** — can you confirm whether Ice Lake, Shenhu, and Nise remain officially restricted/undeveloped?
>
> Thank you very much for your help!

### Schema Fields to Update Upon Reply
- `lodging.accepts_foreigners`, `lodging.accepts_foreigners_verified_at`, `lodging.booking_channel`, `lodging.price_tier`, `lodging.contact_info`, `permits_and_alerts.last_verified_at`

---

## 6. Route-Specific Bilingual Communication Cards (`generate-bilingual-card`)

### Card 1 — Taxi / Van Drop-off (`taxi_transfer`)
- **Title (EN / ZH):** Transfer to Xidang Gate or Pickup at Ninong / 前往西当售票处或尼农接站
- **Phrase (ZH):** 您好，请送我去梅里雪山雨崩景区的**西当售票处**（接驳车乘车点）。另外请问从**尼农村停车场**包车或拼车回飞来寺/德钦大概多少钱？
- **Pinyin:** Nín hǎo, qǐng sòng wǒ qù Méilǐ Xuěshān Yǔbēng jǐngqū de Xīdāng shòupiàochù (jiēbóchē chéngchēdiǎn). Lìngwài qǐngwèn cóng Nínóng Cūn tíngchēchǎng bāochē huò pīnchē huí Fēiláisì / Déqīn dàgài duōshao qián?
- **Phrase (EN):** Hello, please take me to the Xidang Ticket Office (shuttle bus hub) for Yubeng Village. Also, how much is a private or shared car from Ninong Village Parking back to Feilai Temple or Deqin?

### Card 2 — Ticket Window (`ticket_purchase`)
- **Title (EN / ZH):** Yubeng Ticket & Official Shuttle Bus / 购买雨崩门票与官方接驳车票
- **Phrase (ZH):** 您好，我是外籍游客，这是我的护照。我要买一张**雨崩景区门票**，以及从西当到**下雨崩村**的官方接驳车票。请问今天神瀑线和尼农线正常开放吗？
- **Pinyin:** Nín hǎo, wǒ shì wàijí yóukè, zhè shì wǒ de hùzhào. Wǒ yào mǎi yī zhāng Yǔbēng jǐngqū ménpiào, yǐjí cóng Xīdāng dào Xià Yǔbēng Cūn de guānfāng jiēbóchē piào. Qǐngwèn jīntiān Shénpù xiàn hé Nínóng xiàn zhèngcháng kāifàng ma?
- **Phrase (EN):** Hello, I am an international traveler and here is my passport. I would like one Yubeng Scenic Area ticket and one official shuttle ticket from Xidang to Lower Yubeng Village. Are Sacred Waterfall and Ninong Canyon open today?

### Card 3 — Dietary / Allergies (`dietary`)
- **Title (EN / ZH):** Food Allergy & Yak-Butter / Nut Check / 食物过敏及酥油/坚果确认
- **Phrase (ZH):** 您好，我对**花生、坚果以及乳制品（包括酥油）过敏**。请问这道菜里有没有这些配料？请帮我做清淡、不辣的餐食，谢谢！
- **Pinyin:** Nín hǎo, wǒ duì huāshēng, jiānguǒ yǐjí rǔzhìpǐn (bāokuò sūyóu) guòmǐn. Qǐngwèn zhè dào cài lǐ yǒu méiyǒu zhèxiē pèiliào? Qǐng bāng wǒ zuò qīngdàn, bù là de cānshí, xièxie!
- **Phrase (EN):** Hello, I am allergic to peanuts, tree nuts, and dairy (including yak butter). Does this dish contain any of those ingredients? Please prepare a mild, non-spicy meal. Thank you!

### Card 4 — Emergency / Altitude Sickness (`emergency`)
- **Title (EN / ZH):** Altitude Sickness or Trail Emergency / 高原反应或徒步紧急求助
- **Phrase (ZH):** 紧急求助：我在雨崩村/神瀑途中出现严重**高原反应（头痛/呼吸困难）**或受伤，需要氧气、协助联系景区救援或安排车辆立即下撤至低海拔地区（德钦县医院），请帮忙拨打 120。
- **Pinyin:** Jǐnjí qiúzhù: Wǒ zài Yǔbēng Cūn / Shénpù túzhōng chūxiàn yánzhòng gāoyuán fǎnyìng (tóutòng / hūxī kùnnan) huò shòushāng, xūyào yǎngqì, xiézhù liánxì jǐngqū jiùyuán huò ānpái chēliàng lìjí xiàchè zhì dī hǎibá dìqū (Déqīn Xiàn Yīyuàn), qǐng bāngmáng bōdǎ 120.
- **Phrase (EN):** Emergency: I am experiencing severe altitude sickness (headache / difficulty breathing) or injury in Yubeng Village / on the Sacred Waterfall trail. I need oxygen, scenic area rescue assistance, or immediate vehicle evacuation to lower altitude (Deqin County Hospital). Please help call 120.
