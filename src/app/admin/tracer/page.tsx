import type { Metadata } from "next";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import {
  OsmTrailTracer,
  type BuiltInReferencePreset,
} from "@/components/tracer/OsmTrailTracer";

export const metadata: Metadata = {
  title: "OSM Trail Tracer | Cloudstep",
  description:
    "Trace clean hiking GPX tracks directly over OpenStreetMap and OpenTopoMap with reference GPX/KML overlays.",
};

export const dynamic = "force-dynamic";

export default function AdminTracerPage() {
  const slugs = [
    { slug: "tiger-leaping-gorge-high-trail", label: "Tiger Leaping Gorge" },
    { slug: "yubeng-village-meili-basecamp", label: "Yubeng Village" },
  ];

  const presets: BuiltInReferencePreset[] = [];
  for (const item of slugs) {
    const detail = getPublicTrailBySlug(item.slug);
    if (!detail) continue;
    const pts = detail.stages.flatMap((s) =>
      s.track_geom.coordinates.map(([lng, lat, ele]) => ({ lng, lat, ele })),
    );
    if (pts.length >= 2) {
      presets.push({
        slug: item.slug,
        label: item.label,
        points: pts,
      });
    }
  }

  return <OsmTrailTracer presets={presets} />;
}
