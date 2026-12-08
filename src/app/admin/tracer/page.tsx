import type { Metadata } from "next";
import { getCatalogItems } from "@/lib/catalog";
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
  const catalog = getCatalogItems();

  const presets: BuiltInReferencePreset[] = [];
  for (const item of catalog) {
    const detail = getPublicTrailBySlug(item.trail.slug);
    if (!detail) continue;
    const pts = detail.stages.flatMap((s) =>
      s.track_geom.coordinates.map(([lng, lat, ele]) => ({ lng, lat, ele })),
    );
    if (pts.length >= 2) {
      presets.push({
        slug: item.trail.slug,
        label: item.trail.name_en,
        points: pts,
      });
    }
  }

  return <OsmTrailTracer presets={presets} />;
}
