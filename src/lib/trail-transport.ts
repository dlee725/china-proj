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
    inboundLabel: "Naxi Family Guesthouse Trailhead (纳西雅阁)",
    exitLabel: "Tina's Guesthouse Roadhead (张老师客栈)",
    vehicleOptions: [
      "Shared Carpool (Lijiang <-> Gorge Round-Trip)",
      "Private Car / SUV Charter (Round-Trip)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Daily hiker carpools and private cars run between Lijiang, Naxi Family, and Tina's; forward main bags along the gorge.",
  },
  "wudi-lake-alpine-loop": {
    gatewayHubs: [
      "Shangri-La Dukezong Old Town (Hotel Pickup)",
      "Shangri-La HSR / Airport",
    ],
    inboundLabel: "Wudi Lake Trailhead Parking (无底湖起点停车场)",
    exitLabel: "Wudi Lake Trailhead Parking (same-day return)",
    vehicleOptions: [
      "Shared Carpool (Dukezong Hotel Pickup, 08:30–17:30)",
      "Private SUV Charter (Full-Day Wait-at-Trailhead)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "Shared carpools offer door-to-door Dukezong Old Town hotel pickup (~2h drive each way); private SUVs wait at the trailhead. Keep main luggage at your Shangri-La hotel.",
  },
  "yubeng-xidang-access": {
    gatewayHubs: [
      "Lijiang Old Town / HSR",
      "Shangri-La Old Town / HSR",
      "Feilai Temple (飞来寺)",
      "Deqin County",
    ],
    inboundLabel: "Xidang Trailhead & Ticket Office (西当温泉)",
    exitLabel: "Lower Yubeng Village (Official Eco-Bus ~40 min or Foot)",
    vehicleOptions: [
      "Shared Multi-Day Transfer from Lijiang (2+ Hikers) + Official Eco-Bus",
      "Private Transfer to Xidang + Official Park Eco-Bus (~40 min)",
      "Private Transfer to Xidang (Hike In on Foot)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Private cars & motorcycles cannot enter Yubeng; official scenic eco-buses run Xidang <-> Yubeng (~40 min).",
  },
  "yubeng-sacred-waterfall": {
    gatewayHubs: [
      "Feilai Temple (飞来寺)",
      "Xidang Trailhead (西当温泉)",
      "Lijiang Old Town / HSR",
    ],
    inboundLabel: "Xidang Official Eco-Bus (~40 min) to Lower Yubeng",
    exitLabel: "Xidang Official Eco-Bus or Ninong Exit Pickup",
    vehicleOptions: [
      "Official Xidang Park Eco-Bus (~40 min to Village)",
      "Shared Multi-Day Transfer from Lijiang (2+ Hikers) + Official Eco-Bus",
      "Private Transfer to Xidang + Official Eco-Bus",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Sacred Waterfall is walked on foot from Lower Yubeng (no dedicated trail shuttle); leave bags at your village inn.",
  },
  "yubeng-ninong-canyon": {
    gatewayHubs: [
      "Lijiang Old Town / HSR",
      "Shangri-La Old Town / HSR",
      "Feilai Temple (飞来寺)",
      "Deqin County",
    ],
    inboundLabel: "Lower Yubeng Village (walk downhill)",
    exitLabel: "Ninong Village Parking Pickup (尼农村停车场)",
    vehicleOptions: [
      "Shared Multi-Day Group Return (Ninong -> Shangri-La / Lijiang, 2+ Hikers)",
      "Private Van / SUV Pickup at Ninong (to Feilai Temple / Shangri-La)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No fixed public bus at Ninong exit; join a scheduled multi-day return or pre-book a private pickup driver and send extra bags out via Xidang.",
  },
  "yubeng-ice-lake": {
    gatewayHubs: [
      "Feilai Temple (飞来寺)",
      "Xidang Trailhead (西当温泉)",
      "Lijiang Old Town / HSR",
    ],
    inboundLabel: "Xidang Official Eco-Bus (~40 min) to Upper Yubeng",
    exitLabel: "Upper Yubeng Return / Official Eco-Bus",
    vehicleOptions: [
      "Official Xidang Park Eco-Bus (~40 min to Village)",
      "Shared Multi-Day Transfer from Lijiang (2+ Hikers) + Official Eco-Bus",
      "Private Transfer to Xidang + Official Eco-Bus",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No separate Ice Lake shuttle; access into Yubeng is via Xidang official eco-bus (~40 min). Store bags at Upper Yubeng lodge.",
  },
  "yubeng-nise-route": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Eco-Bus (~40 min) to Upper Yubeng",
    exitLabel: "Upper Yubeng Return / Official Eco-Bus",
    vehicleOptions: [
      "Official Xidang Park Eco-Bus (~40 min to Village)",
      "Private Transfer to Xidang + Official Eco-Bus",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "No separate Nise shuttle; access into Yubeng is via Xidang official eco-bus (~40 min). Store bags at Upper Yubeng lodge.",
  },
  "yubeng-sacred-lake": {
    gatewayHubs: ["Feilai Temple (飞来寺)", "Xidang Trailhead (西当温泉)"],
    inboundLabel: "Xidang Official Eco-Bus (~40 min) to Lower Yubeng",
    exitLabel: "Lower Yubeng Return / Pre-Booked Ninong Pickup",
    vehicleOptions: [
      "Official Xidang Park Eco-Bus (~40 min to Village)",
      "Private Transfer to Xidang + Pre-Booked Ninong Exit Pickup",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Access into Yubeng is via Xidang official eco-bus (~40 min); Ninong exit transfers must be pre-booked privately.",
  },
  "nanjiluo-alpine-lakes": {
    gatewayHubs: ["Shangri-La", "Cizhong Village (茨中村)", "Deqin County"],
    inboundLabel:
      "Badi Township / Nanjiluo Visitor Center (巴迪乡 / 南极洛游客中心)",
    exitLabel: "Badi Township / Visitor Center Return",
    vehicleOptions: [
      "Shared Carpool to Badi / Visitor Center + Official Park Shuttle",
      "Private Car / SUV Charter (Gateway <-> Badi Visitor Center)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "Access to Badi / Nanjiluo Visitor Center is seasonal (closed in winter); keep main luggage at your Cizhong or Shangri-La lodge.",
  },
  "abuji-tso-traverse": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Abuji Tso Trailhead (阿布吉措起点)",
    exitLabel: "Xiaozhongdian Pasture Exit (小中甸牧场出口)",
    vehicleOptions: [
      "Official Scenic-Area Shared Day Shuttle (Shangri-La Round-Trip)",
      "Private SUV Charter (Drop-Off & Xiaozhongdian Exit Pickup)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "The scenic area operates its own round-trip day shuttle from Shangri-La; private charters are optional. Keep main luggage at your Shangri-La hotel.",
  },
  "haba-black-lake": {
    gatewayHubs: [
      "Lijiang Old Town / City",
      "Lijiang Airport / HSR",
      "Shangri-La Old Town / HSR",
    ],
    inboundLabel:
      "Haba Village (哈巴村) -> Black Lake Forestry Trailhead (黑海林区起点)",
    exitLabel: "Haba Village Valley Exit (哈巴村谷口)",
    vehicleOptions: [
      "Shared Carpool to Haba Village + Local Village Shuttle",
      "Private Car Charter to Haba Village + Local Village Shuttle",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Reach Haba Village by shared carpool or private car from Lijiang or Shangri-La, then transfer by local village vehicle to the forestry trailhead. Store extra bags in Haba Village.",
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
      "Private SUV Charter (Shangri-La Round-Trip & Full-Day Wait)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No public shuttle or regular carpool; arrange a private SUV from Shangri-La with same-day wait-at-trailhead. Keep main luggage at your Shangri-La hotel.",
  },
  "pudacuo-niru-trail": {
    gatewayHubs: ["Shangri-La Dukezong Old Town", "Shangri-La HSR / Airport"],
    inboundLabel: "Niru Village Trailhead (尼汝村, ~3h from Shangri-La)",
    exitLabel: "Niru Village Pickup -> Shangri-La (~3h return)",
    vehicleOptions: [
      "Private Car / SUV Charter (Shangri-La <-> Niru Village, ~3h)",
      "Multi-Day Private Transfer (+ Local Pack Horse & Camp Gear Support)",
    ],
    supportsLuggageForwarding: true,
    luggageNote:
      "Pudacuo sightseeing buses do not enter Niru Village (~3h mountain road). Store main bags in Shangri-La or Niru Village; local pack horses can haul camping gear up to 4,100 m Nanbao Pasture.",
  },
  "kongque-mountain-pass": {
    gatewayHubs: [
      "Shangri-La",
      "Feilai Temple (飞来寺)",
      "Cizhong Village (茨中村)",
      "Deqin County",
    ],
    inboundLabel: "Kongque Mountain Tunnel Parking (孔雀山隧道停车场)",
    exitLabel: "Kongque Mountain Tunnel Parking (2D1N return)",
    vehicleOptions: [
      "Shared 2-Day Carpool (2+ Hikers, Degong Corridor)",
      "Private Car / SUV Charter (Multi-Day Degong Corridor)",
    ],
    supportsLuggageForwarding: false,
    luggageNote:
      "No single-day one-way shuttle; Degong Highway trips typically run as 2-day carpools (2+ hikers) or multi-day private charters. Keep luggage in the vehicle.",
  },
};

const DEFAULT_TRANSPORT_OPTIONS: TrailTransportOptions = {
  gatewayHubs: ["Shangri-La Old Town / HSR", "Lijiang Old Town / HSR"],
  inboundLabel: "Primary Trailhead Drop-Off",
  exitLabel: "Trailhead / Roadhead Exit Pickup",
  vehicleOptions: [
    "Shared Carpool / Local Minivan",
    "Private Car / SUV Charter",
  ],
  supportsLuggageForwarding: false,
  luggageNote: "Store extra luggage at your base hotel before heading out.",
};

export function getTrailTransportOptions(slug: string): TrailTransportOptions {
  return TRAIL_TRANSPORT_MAP[slug] ?? DEFAULT_TRANSPORT_OPTIONS;
}
