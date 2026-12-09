export interface TrailTransportOptions {
  gatewayHubs: string[];
  inboundLabel: string;
  exitLabel: string;
  vehicleOptions: string[];
  supportsLuggageForwarding: boolean;
  luggageNote: string;
}

const TRAIL_TRANSPORT_MAP: Record<string, TrailTransportOptions> = {
  "tiger-leaping-gorge-high-trail": {
    gatewayHubs: ["Lijiang Old Town / HSR", "Shangri-La Old Town / HSR"],
    inboundLabel: "Naxi Family Trailhead (纳西雅阁)",
    exitLabel: "Tina's Guesthouse Roadhead (张老师客栈)",
    vehicleOptions: [
      "Shared Hiker Bus + Local Minivan",
      "Private Car / SUV Charter",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Market-run buses and vans serve the gorge; forward luggage between Qiaotou / Naxi Family, Halfway, and Tina's.",
  },
  "wudi-lake-alpine-loop": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Wudi Lake Trailhead Parking (无底湖起点停车场)",
    exitLabel: "Wudi Lake Trailhead Parking (same-day return)",
    vehicleOptions: [
      "Private 4WD / High-Clearance SUV (Wait-at-Trailhead)",
      "Private Minivan / Car Charter (Dry Season)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No official park shuttle; high-clearance SUV recommended in rainy season. Keep main luggage at your Shangri-La hotel.",
  },
  "yubeng-xidang-access": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Deqin County", "Shangri-La"],
    inboundLabel: "Xidang Trailhead & Ticket Office (西当温泉)",
    exitLabel: "Lower Yubeng Village (via Official Park Minibus or Foot)",
    vehicleOptions: [
      "Private Transfer to Xidang + Official Park Minibus Shuttle",
      "Private Transfer to Xidang (Hike In on Foot)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Private cars & motorcycles cannot enter Yubeng; official scenic minibus shuttles operate from Xidang.",
  },
  "yubeng-sacred-waterfall": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Minibus Shuttle to Lower Yubeng",
    exitLabel: "Xidang Official Minibus or Ninong Exit Pickup",
    vehicleOptions: [
      "Official Xidang Park Minibus Shuttle (to Village)",
      "Private Transfer to Xidang + Official Minibus Shuttle",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Sacred Waterfall is walked on foot from Lower Yubeng (no dedicated trail shuttle); leave bags at your village inn.",
  },
  "yubeng-ninong-canyon": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Deqin County", "Shangri-La"],
    inboundLabel: "Lower Yubeng Village (walk downhill)",
    exitLabel: "Ninong Village Parking Pickup (尼农村停车场)",
    vehicleOptions: [
      "Pre-Booked Private Van / SUV Pickup at Ninong",
      "Private SUV Charter (Ninong to Feilai Temple / Shangri-La)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No fixed official shuttle at Ninong exit; arrange a pre-booked pickup driver and send extra bags out via Xidang.",
  },
  "yubeng-ice-lake": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Minibus Shuttle to Upper Yubeng",
    exitLabel: "Upper Yubeng Return / Official Minibus Shuttle",
    vehicleOptions: [
      "Official Xidang Park Minibus Shuttle (to Village)",
      "Private Transfer to Xidang + Official Minibus Shuttle",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No separate Ice Lake shuttle; access into Yubeng is via Xidang official minibus. Store bags at Upper Yubeng lodge.",
  },
  "yubeng-nise-route": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Minibus Shuttle to Upper Yubeng",
    exitLabel: "Upper Yubeng Return / Official Minibus Shuttle",
    vehicleOptions: [
      "Official Xidang Park Minibus Shuttle (to Village)",
      "Private Transfer to Xidang + Official Minibus Shuttle",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No separate Nise shuttle; access into Yubeng is via Xidang official minibus. Store bags at Upper Yubeng lodge.",
  },
  "yubeng-sacred-lake": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Minibus Shuttle to Lower Yubeng",
    exitLabel: "Lower Yubeng Return / Pre-Booked Ninong Pickup",
    vehicleOptions: [
      "Official Xidang Park Minibus Shuttle (to Village)",
      "Private Transfer to Xidang + Pre-Booked Ninong Exit Pickup",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Access into Yubeng is via Xidang official minibus; Ninong exit transfers must be pre-booked privately.",
  },
  "nanjiluo-alpine-lakes": {
    gatewayHubs: ["Cizhong Village (茨中村)", "Shangri-La", "Deqin"],
    inboundLabel: "Badi / Visitor Center -> Official Shuttle to Trailhead",
    exitLabel: "Official Shuttle -> Badi / Cizhong Transfer",
    vehicleOptions: [
      "Private SUV to Visitor Center + Official Park Shuttle Bus",
      "One-Way Private Transfer (Cizhong <-> Badi Visitor Center)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "Reservation-controlled entry with visitor-center transit buses (closed in winter). Keep main luggage at Cizhong lodge.",
  },
  "abuji-tso-traverse": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Abuji Upper Trailhead (阿布吉措高起点)",
    exitLabel: "Xiaozhongdian Pasture Exit (小中甸牧场出口)",
    vehicleOptions: [
      "Private SUV Charter (Drop-Off & Exit Pickup)",
      "Shared Ride / Private Transfer to Trailhead",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No official park shuttle; trailhead access depends on seasonal fire-prevention & local entry checkpoints.",
  },
  "haba-black-lake": {
    gatewayHubs: ["Lijiang Old Town / HSR", "Shangri-La Old Town / HSR"],
    inboundLabel: "Haba Village -> Haba Forest Entry (哈巴林区起点)",
    exitLabel: "Haba Village Valley Exit (哈巴村谷口)",
    vehicleOptions: [
      "Private Transfer to Haba Village + Local High-Clearance 4WD",
      "Private Transfer to Haba Village (+ Local Guide & Pack Horse Option)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No official park shuttle; village high-clearance cars, guides, and pack horses are arranged locally in Haba Village.",
  },
  "ganheba-glacier-valley": {
    gatewayHubs: ["Baisha Old Town (白沙古镇)", "Lijiang Old Town / HSR"],
    inboundLabel: "Ganheba Southern Trailhead (干河坝南侧起点)",
    exitLabel: "Ganhaizi Canyon Exit (甘海子峡谷出口)",
    vehicleOptions: [
      "Private Car / SUV Charter (Drop-Off & Ganhaizi Pickup)",
      "Private Drop-Off + Pre-Booked Return Pickup",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No fixed scenic return bus for the Lijiang Ganheba hiking exit; pre-book both drop-off and Ganhaizi pickup.",
  },
  "meili-north-slope": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Deqin County", "Shangri-La"],
    inboundLabel: "Yagong Village Trailhead (亚贡村起点)",
    exitLabel: "Yagong Village Trailhead (scheduled multi-day pickup)",
    vehicleOptions: [
      "Private 4WD Charter (Yagong Drop-Off & Multi-Day Pickup)",
      "Private Transfer to Yagong (+ Local Guide & Mule Support)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No official park shuttle exists; store main luggage at Feilai Temple and arrange local mules via Yagong.",
  },
  "qianhu-mountain-lakes": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Qianhu Mountain Trailhead (千湖山徒步起点)",
    exitLabel: "Qianhu Mountain Trailhead (same-day return)",
    vehicleOptions: [
      "Private SUV / 4WD Charter (Trailhead Drop-Off & Wait)",
      "Shared Ride / Private Transfer (Shangri-La <-> Sanba)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No official park shuttle; seasonal reserve checkpoints apply. Keep main luggage at your Shangri-La hotel.",
  },
  "pudacuo-niru-trail": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Mailiang Pasture / Niru Village (麦良牧场起点)",
    exitLabel: "Mailiang Pasture / Niru Village Pickup",
    vehicleOptions: [
      "Private 4WD / High-Clearance SUV Charter (Niru Drop-Off & Pickup)",
      "Multi-Day Private 4WD Transfer (+ Local Guide Arrangement)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "Pudacuo sightseeing buses do not cover the long Niru trail; use private 4WD transfers and store luggage in Shangri-La.",
  },
  "kongque-mountain-pass": {
    gatewayHubs: ["Cizhong Village (茨中村)", "Feilai Temple / Deqin"],
    inboundLabel: "Kongque Tunnel Parking Lot (孔雀山隧道停车场)",
    exitLabel: "Kongque Tunnel Parking Lot (same-day return)",
    vehicleOptions: [
      "Private SUV Charter (Degong Highway Full-Day Wait)",
      "One-Way Private Transfer (Cizhong / Deqin toward Bingzhongluo)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No park shuttle; Degong Highway is subject to weather, snow, and rockfall controls. Keep luggage in your charter vehicle.",
  },
};

const DEFAULT_TRANSPORT_OPTIONS: TrailTransportOptions = {
  gatewayHubs: ["Shangri-La Old Town / HSR", "Lijiang Old Town / HSR"],
  inboundLabel: "Primary Trailhead Drop-Off",
  exitLabel: "Trailhead / Roadhead Exit Pickup",
  vehicleOptions: [
    "Private SUV / 4WD Charter",
    "Shared Shuttle / Local Minivan",
  ],
  supportsLuggageForwarding: false,
  luggageNote: "Store extra luggage at your base hotel before heading out.",
};

export function getTrailTransportOptions(slug: string): TrailTransportOptions {
  return TRAIL_TRANSPORT_MAP[slug] ?? DEFAULT_TRANSPORT_OPTIONS;
}
