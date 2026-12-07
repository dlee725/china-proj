import { z } from "zod";
import {
  BilingualCardSchema,
  LodgingSchema,
  PermitAlertSchema,
  PoiSchema,
  StageSchema,
  TrailSchema,
} from "@/lib/schemas";

const TRAIL_IDS = {
  tigerLeapingGorge: "11111111-1111-4111-8111-111111111101",
  yubengVillage: "11111111-1111-4111-8111-111111111102",
} as const;

const STAGE_IDS = {
  tlgDay1: "22222222-2222-4222-8222-222222222201",
  yubengSacredWaterfall: "22222222-2222-4222-8222-222222222202",
} as const;

const POI_IDS = {
  tlgNaxiTrailhead: "33333333-3333-4333-8333-333333333301",
  yubengXidangTrailhead: "33333333-3333-4333-8333-333333333302",
} as const;

const LODGING_IDS = {
  tlgHalfway: "44444444-4444-4444-8444-444444444401",
  yubengUpperLodge: "44444444-4444-4444-8444-444444444402",
} as const;

export const PilotDatasetSchema = z.object({
  trails: z.array(TrailSchema).min(2),
  stages: z.array(StageSchema).min(2),
  pois: z.array(PoiSchema).min(2),
  lodging: z.array(LodgingSchema).min(2),
  permits_and_alerts: z.array(PermitAlertSchema).min(2),
  bilingual_cards: z.array(BilingualCardSchema).min(2),
});

export type PilotDataset = z.infer<typeof PilotDatasetSchema>;

const rawPilotDataset: PilotDataset = {
  trails: [
    {
      id: TRAIL_IDS.tigerLeapingGorge,
      slug: "tiger-leaping-gorge-high-trail",
      name_en: "Tiger Leaping Gorge High Trail",
      name_zh: "虎跳峡高路徒步",
      region_en: "Shangri-La / Lijiang",
      region_zh: "香格里拉 / 丽江",
      province_en: "Yunnan",
      province_zh: "云南省",
      summary_en:
        "Classic 2-day village-to-village canyon trek above the Jinsha River with family-run guesthouses and clear trailhead buses from Lijiang.",
      summary_zh:
        "经典的金沙江峡谷两天高路徒步线路，沿途客栈成熟，可从丽江或香格里拉便捷乘车前往。",
      difficulty: "moderate",
      distance_km: 22.0,
      elevation_gain_m: 1150,
      max_elevation_m: 2670,
      min_days: 2,
      max_days: 2,
      crs: "EPSG:4326",
      overview_geom: {
        type: "LineString",
        coordinates: [
          [100.0612, 27.1845],
          [100.1088, 27.2114],
          [100.1456, 27.2368],
        ],
      },
      route_status: "open",
      is_published: true,
      compliance_verified_at: "2026-11-15T08:00:00Z",
      compliance_notes_en:
        "Official established village high trail; scenic area ticket required at Qiaotou entrance. No restricted reserve entry.",
      compliance_notes_zh:
        "成熟开放的虎跳峡高路徒步线路，需在桥头镇景区入口购买门票，不涉及未开放保护区。",
    },
    {
      id: TRAIL_IDS.yubengVillage,
      slug: "yubeng-village-meili-basecamp",
      name_en: "Yubeng Village Alpine Trails",
      name_zh: "雨崩村梅里雪山徒步",
      region_en: "Deqin / Meili Snow Mountain",
      region_zh: "德钦 / 梅里雪山",
      province_en: "Yunnan",
      province_zh: "云南省",
      summary_en:
        "Multi-day alpine basecamp hiking from Upper and Lower Yubeng to Sacred Waterfall and Ice Lake beneath Kawagarbo.",
      summary_zh:
        "以上、下雨崩村为大本营的多日高原徒步，涵盖神瀑与冰湖两条经典开放线路。",
      difficulty: "challenging",
      distance_km: 35.0,
      elevation_gain_m: 2100,
      max_elevation_m: 3860,
      min_days: 3,
      max_days: 4,
      crs: "EPSG:4326",
      overview_geom: {
        type: "LineString",
        coordinates: [
          [98.8184, 28.4012],
          [98.7865, 28.3921],
          [98.7582, 28.3749],
        ],
      },
      route_status: "seasonal_open",
      is_published: true,
      compliance_verified_at: "2026-11-15T08:00:00Z",
      compliance_notes_en:
        "Open official trails to Sacred Waterfall and Ice Lake only; off-trail glacier or closed pass routes are excluded.",
      compliance_notes_zh:
        "仅涵盖官方开放的神瀑与冰湖线路，严禁进入未开放冰川或封闭垭口区域。",
    },
  ],
  stages: [
    {
      id: STAGE_IDS.tlgDay1,
      trail_id: TRAIL_IDS.tigerLeapingGorge,
      stage_number: 1,
      name_en: "Naxi Family to Halfway Guesthouse",
      name_zh: "纳西雅阁至中途客栈",
      description_en:
        "Ascend the 28 Bends switchbacks to the high ridge, then traverse past Tea Horse Guesthouse to Halfway.",
      description_zh:
        "经二十八道拐爬升至高路垭口，随后平缓横切经茶马客栈抵达中途客栈。",
      start_point_en: "Naxi Family Guesthouse",
      start_point_zh: "纳西雅阁",
      end_point_en: "Halfway Guesthouse",
      end_point_zh: "中途客栈",
      distance_km: 13.5,
      elevation_gain_m: 820,
      elevation_loss_m: 410,
      estimated_hours: 6.0,
      crs: "EPSG:4326",
      track_geom: {
        type: "LineString",
        coordinates: [
          [100.0751, 27.1932, 2060],
          [100.0972, 27.2064, 2670],
          [100.1294, 27.2248, 2340],
        ],
      },
      source_crs_audited: true,
      gpx_download_url: "https://tracks.example.com/gpx/tlg-stage-1-wgs84.gpx",
    },
    {
      id: STAGE_IDS.yubengSacredWaterfall,
      trail_id: TRAIL_IDS.yubengVillage,
      stage_number: 1,
      name_en: "Lower Yubeng to Sacred Waterfall (Out & Back)",
      name_zh: "下雨崩至神瀑往返",
      description_en:
        "Well-marked pilgrimage footpath through alpine forest and prayer-flag meadows to Sacred Waterfall.",
      description_zh:
        "沿成熟朝圣步道穿越高山森林与经幡草甸，抵达梅里神瀑后原路返回。",
      start_point_en: "Lower Yubeng Village",
      start_point_zh: "下雨崩村",
      end_point_en: "Sacred Waterfall",
      end_point_zh: "雨崩神瀑",
      distance_km: 13.0,
      elevation_gain_m: 620,
      elevation_loss_m: 620,
      estimated_hours: 5.5,
      crs: "EPSG:4326",
      track_geom: {
        type: "LineString",
        coordinates: [
          [98.7865, 28.3921, 3050],
          [98.7712, 28.3824, 3380],
          [98.7582, 28.3749, 3660],
        ],
      },
      source_crs_audited: true,
      gpx_download_url: "https://tracks.example.com/gpx/yubeng-sacred-waterfall-wgs84.gpx",
    },
  ],
  pois: [
    {
      id: POI_IDS.tlgNaxiTrailhead,
      trail_id: TRAIL_IDS.tigerLeapingGorge,
      stage_id: STAGE_IDS.tlgDay1,
      name_en: "Naxi Family Trailhead",
      name_zh: "纳西雅阁徒步起点",
      category: "trailhead",
      crs: "EPSG:4326",
      location: { type: "Point", coordinates: [100.0751, 27.1932] },
      elevation_m: 2060,
      notes_en: "Common starting point for hikers skipping the lower road walk; hot meals and luggage forwarding available.",
      notes_zh: "常见高路徒步起点，可跳过下方公路段，提供餐饮与行李托运服务。",
    },
    {
      id: POI_IDS.yubengXidangTrailhead,
      trail_id: TRAIL_IDS.yubengVillage,
      stage_id: null,
      name_en: "Xidang Ticket Office & Jeep Transfer Hub",
      name_zh: "西当景区售票处与越野车换乘点",
      category: "ticket_office",
      crs: "EPSG:4326",
      location: { type: "Point", coordinates: [98.8184, 28.4012] },
      elevation_m: 2630,
      notes_en: "Passport required for scenic ticket purchase and official village off-road shuttle booking.",
      notes_zh: "购买景区门票及乘坐村内官方越野换乘车需出示护照原件。",
    },
  ],
  lodging: [
    {
      id: LODGING_IDS.tlgHalfway,
      trail_id: TRAIL_IDS.tigerLeapingGorge,
      stage_id: STAGE_IDS.tlgDay1,
      name_en: "Halfway Guesthouse",
      name_zh: "中途客栈",
      address_en: "Bendiwan Village, Tiger Leaping Gorge Town, Shangri-La",
      address_zh: "云南省迪庆州香格里拉市虎跳峡镇本地湾村",
      crs: "EPSG:4326",
      location: { type: "Point", coordinates: [100.1294, 27.2248] },
      accepts_foreigners: true,
      accepts_foreigners_verified_at: "2026-11-10T09:00:00Z",
      booking_channel: "trip_com",
      contact_info: "Trip.com listing or WeChat reservation via official front desk",
      price_tier: "budget",
      notes_en: "Long-established international hiker stop with terrace views of Jade Dragon Snow Mountain.",
      notes_zh: "资深国际徒步客栈，露台可直面玉龙雪山，支持外宾护照登记。",
    },
    {
      id: LODGING_IDS.yubengUpperLodge,
      trail_id: TRAIL_IDS.yubengVillage,
      stage_id: STAGE_IDS.yubengSacredWaterfall,
      name_en: "Yubeng Alpine View Lodge",
      name_zh: "雨崩雪山观景客栈",
      address_en: "Lower Yubeng Village, Yunling Township, Deqin County",
      address_zh: "云南省迪庆州德钦县云岭乡下雨崩村",
      crs: "EPSG:4326",
      location: { type: "Point", coordinates: [98.7865, 28.3921] },
      accepts_foreigners: true,
      accepts_foreigners_verified_at: "2026-11-10T09:00:00Z",
      booking_channel: "trip_com",
      contact_info: "Trip.com verified international booking",
      price_tier: "midrange",
      notes_en: "Heated rooms and oxygen canisters available; confirm passport registration on booking.",
      notes_zh: "提供地暖房间与氧气瓶补给，预订时请再次确认外宾护照登记。",
    },
  ],
  permits_and_alerts: [
    {
      id: "55555555-5555-4555-8555-555555555501",
      trail_id: TRAIL_IDS.tigerLeapingGorge,
      category: "scenic_ticket",
      severity: "info",
      title_en: "Scenic Area Entry Ticket Required at Qiaotou",
      title_zh: "桥头镇入口需购买景区门票",
      body_en:
        "All hikers must present a valid passport at the Tiger Leaping Gorge ticket gate and purchase the official scenic ticket.",
      body_zh:
        "所有徒步者进入虎跳峡景区均需在售票处出示有效护照并购买官方门票。",
      is_blocking: false,
      effective_from: "2026-01-01T00:00:00Z",
      effective_to: null,
      source_url: null,
      last_verified_at: "2026-11-15T08:00:00Z",
    },
    {
      id: "55555555-5555-4555-8555-555555555502",
      trail_id: TRAIL_IDS.yubengVillage,
      category: "altitude_advisory",
      severity: "warning",
      title_en: "High Altitude (3,050m–3,860m) & Winter Snow Advisory",
      title_zh: "高海拔（3050–3860米）及冬季降雪提示",
      body_en:
        "Acclimatize in Shangri-La or Feilai Temple before hiking. Heavy snow may temporarily close the Ice Lake trail.",
      body_zh:
        "建议先在香格里拉或飞来寺适应海拔；强降雪期间冰湖步道可能临时封闭。",
      is_blocking: false,
      effective_from: "2026-11-01T00:00:00Z",
      effective_to: "2027-04-30T23:59:59Z",
      source_url: null,
      last_verified_at: "2026-11-15T08:00:00Z",
    },
  ],
  bilingual_cards: [
    {
      id: "66666666-6666-4666-8666-666666666601",
      trail_id: TRAIL_IDS.tigerLeapingGorge,
      poi_id: POI_IDS.tlgNaxiTrailhead,
      lodging_id: null,
      context_category: "luggage_storage",
      title_en: "Forward Luggage to Tina's Guesthouse",
      title_zh: "行李托运至张老师客栈",
      phrase_en:
        "Hello, I am hiking the Tiger Leaping Gorge High Trail. Can I store or forward my large backpack to Tina's Guesthouse?",
      phrase_zh:
        "您好，我要徒步虎跳峡高路。请问可以把大背包寄存在这里，或者托运到张老师客栈吗？",
      pinyin: "Nín hǎo, wǒ yào túbù Hǔtiàoxiá gāolù. Qǐngwèn kěyǐ bǎ dà bèibāo jìcún zài zhèlǐ, huòzhě tuōyùn dào Zhāng Lǎoshī Kèzhàn ma?",
      usage_note_en: "Show at Qiaotou bus stop or Naxi Family Guesthouse before starting Day 1.",
    },
    {
      id: "66666666-6666-4666-8666-666666666602",
      trail_id: TRAIL_IDS.yubengVillage,
      poi_id: POI_IDS.yubengXidangTrailhead,
      lodging_id: null,
      context_category: "bus_shuttle",
      title_en: "Village Off-Road Shuttle to Lower Yubeng",
      title_zh: "乘坐村内越野车前往下雨崩村",
      phrase_en:
        "Hello, I would like one ticket for the official off-road shuttle from Xidang to Lower Yubeng Village. Here is my passport.",
      phrase_zh:
        "您好，我想买一张从西当到下雨崩村的官方越野车票。这是我的护照。",
      pinyin: "Nín hǎo, wǒ xiǎng mǎi yī zhāng cóng Xīdāng dào Xià Yǔbēng Cūn de guānfāng yuèyě chēpiào. Zhè shì wǒ de hùzhào.",
      usage_note_en: "Show at the Xidang ticket counter.",
    },
  ],
};

/**
 * Validated at module load so invalid pilot data fails fast.
 */
export const PILOT_DATASET: PilotDataset = PilotDatasetSchema.parse(rawPilotDataset);
