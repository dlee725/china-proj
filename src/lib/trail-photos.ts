export interface TrailPhoto {
  src: string;
  alt_en: string;
  caption_en: string;
  caption_zh: string;
  location_label: string;
  stage_number?: number;
}

export const TRAIL_PHOTOS: Record<string, TrailPhoto[]> = {
  "tiger-leaping-gorge-high-trail": [
    {
      src: "/images/trails/tiger-leaping-gorge-hero.jpg",
      alt_en:
        "Tiger Leaping Gorge High Trail overlooking the Jinsha River and Jade Dragon Snow Mountain",
      caption_en: "High Trail ridge overlooking Jade Dragon Snow Mountain",
      caption_zh: "虎跳峡高路眺望玉龙雪山",
      location_label: "Stage 1 · Haba Ridge",
      stage_number: 1,
    },
    {
      src: "/images/trails/tiger-leaping-gorge-28bends.jpg",
      alt_en: "28 Bends pass with Tibetan prayer flags above Tiger Leaping Gorge",
      caption_en: "28 Bends Summit Pass (2,670m) with prayer flags",
      caption_zh: "二十八道拐最高垭口（2670米）",
      location_label: "Stage 1 · 2,670m Pass",
      stage_number: 1,
    },
    {
      src: "/images/trails/tiger-leaping-gorge-halfway.jpg",
      alt_en: "Wooden viewing terrace at Halfway Guesthouse in Bendiwan Village",
      caption_en: "Golden-hour terrace views at Halfway Guesthouse",
      caption_zh: "本地湾村中途客栈观景露台",
      location_label: "Stage 1–2 · Bendiwan",
      stage_number: 2,
    },
  ],
  "yubeng-village-meili-basecamp": [
    {
      src: "/images/trails/yubeng-village-hero.jpg",
      alt_en: "Yubeng Tibetan village beneath Meili Snow Mountain",
      caption_en: "Yubeng Village beneath Kawagarbo & Meili Snow Mountain",
      caption_zh: "梅里雪山脚下的雨崩村",
      location_label: "Lower Yubeng · 3,050m",
      stage_number: 1,
    },
    {
      src: "/images/trails/yubeng-sacred-waterfall.jpg",
      alt_en: "Stone pilgrimage path adorned with Tibetan prayer flags toward Yubeng Sacred Waterfall",
      caption_en: "Prayer-flag alpine forest trail approaching Sacred Waterfall",
      caption_zh: "穿越经幡原始森林前往梅里神瀑",
      location_label: "Sacred Waterfall Trail · 3,660m",
      stage_number: 1,
    },
    {
      src: "/images/trails/yubeng-ice-lake.jpg",
      alt_en: "Turquoise glacial Ice Lake beneath snow-capped Meili peaks in Yubeng",
      caption_en: "Glacial turquoise Ice Lake beneath Kawagarbo ridge",
      caption_zh: "冰湖高山冰川湖与卡瓦格博雪峰",
      location_label: "Ice Lake Basin · 3,860m",
      stage_number: 1,
    },
  ],
  "huangshan-west-sea-loop": [
    {
      src: "/images/trails/huangshan-hero.jpg",
      alt_en: "Mount Huangshan granite peaks rising above a sea of clouds at sunrise",
      caption_en: "Granite spires & stone ridge steps above the sea of clouds",
      caption_zh: "黄山云海日出与石阶步道",
      location_label: "Bright Summit Ridge · 1,860m",
      stage_number: 1,
    },
    {
      src: "/images/trails/huangshan-west-sea.jpg",
      alt_en: "Carved stone staircases clinging to vertical granite cliffs in Huangshan West Sea Grand Canyon",
      caption_en: "West Sea Grand Canyon stone cliffside trail and Huangshan pines",
      caption_zh: "西海大峡谷绝壁石阶与奇松景观",
      location_label: "West Sea Grand Canyon · 1,590m",
      stage_number: 1,
    },
    {
      src: "/images/trails/huangshan-bright-summit.jpg",
      alt_en: "Sunrise over sea of clouds viewed from Mount Huangshan stone summit terrace",
      caption_en: "Sunrise lookout above the sea of clouds near Bright Summit",
      caption_zh: "光明顶附近石砌观景台云海日出",
      location_label: "Sunrise Terrace · 1,864m",
      stage_number: 1,
    },
  ],
};

export function getTrailPhotos(slug: string): TrailPhoto[] {
  return (
    TRAIL_PHOTOS[slug] ?? [
      {
        src: "/images/trails/tiger-leaping-gorge-hero.jpg",
        alt_en: "China alpine mountain trail",
        caption_en: "Verified open alpine trail",
        caption_zh: "官方开放高山徒步步道",
        location_label: "Cloudstep",
      },
    ]
  );
}
