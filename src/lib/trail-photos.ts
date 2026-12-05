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
