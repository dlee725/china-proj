"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  ArrowRight,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import type { Trail } from "@/lib/schemas";
import { formatWgs84Coords, getDifficultyMeta } from "@/lib/geo/trail-utils";

function getDifficultyColor(difficulty: Trail["difficulty"]): string {
  switch (difficulty) {
    case "easy":
      return "#2E7D32";
    case "moderate":
      return "#1D6FA5";
    case "challenging":
      return "#B82929";
    case "strenuous":
      return "#2A2F2A";
  }
}

interface ChinaExploreMapProps {
  items: CatalogTrailItem[];
  hoveredSlug: string | null;
  selectedSlug: string | null;
  onHoverSlug: (slug: string | null) => void;
  onSelectSlug: (slug: string | null) => void;
  trailHrefPrefix?: string;
  topLeftSlot?: React.ReactNode;
  topControlsClassName?: string;
}

type BasemapStyle = "topo" | "street";

function createRasterStyle(basemap: BasemapStyle): maplibregl.StyleSpecification {
  const isTopo = basemap === "topo";
  return {
    version: 8,
    sources: {
      basemap: {
        type: "raster",
        tiles: isTopo
          ? [
              "https://a.tile.opentopomap.org/{z}/{x}/{y}.png",
              "https://b.tile.opentopomap.org/{z}/{x}/{y}.png",
              "https://c.tile.opentopomap.org/{z}/{x}/{y}.png",
            ]
          : ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: isTopo ? 17 : 19,
        attribution: isTopo
          ? "© OpenStreetMap contributors · © OpenTopoMap (CC-BY-SA)"
          : "© OpenStreetMap contributors",
      },
    },
    layers: [
      {
        id: "basemap-layer",
        type: "raster",
        source: "basemap",
      },
    ],
  };
}

function collectItemsCoords(items: CatalogTrailItem[]): [number, number][] {
  const coords: [number, number][] = [];
  for (const item of items) {
    coords.push(item.centerCoord);
    const paths =
      item.trackPaths.length > 0
        ? item.trackPaths
        : [item.trail.overview_geom.coordinates];
    for (const path of paths) {
      for (const pt of path) {
        coords.push([pt[0], pt[1]]);
      }
    }
  }
  return coords;
}

function boundsFromCoords(
  coords: [number, number][],
  minPad: number,
  padRatio: number,
): [[number, number], [number, number]] {
  if (coords.length === 0) {
    // Default Yunnan hiking corridor
    return [
      [98.4, 26.7],
      [100.6, 28.8],
    ];
  }
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of coords) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  const padLng = Math.max(minPad, (maxLng - minLng) * padRatio);
  const padLat = Math.max(minPad, (maxLat - minLat) * padRatio);
  return [
    [minLng - padLng, minLat - padLat],
    [maxLng + padLng, maxLat + padLat],
  ];
}

function computeItemsBounds(
  items: CatalogTrailItem[],
): [[number, number], [number, number]] {
  return boundsFromCoords(collectItemsCoords(items), 0.12, 0.14);
}

function computeTrailBounds(
  item: CatalogTrailItem,
): [[number, number], [number, number]] {
  return boundsFromCoords(collectItemsCoords([item]), 0.015, 0.22);
}

export function ChinaExploreMap({
  items,
  hoveredSlug,
  selectedSlug,
  onHoverSlug,
  onSelectSlug,
  trailHrefPrefix = "/trails",
  topLeftSlot,
  topControlsClassName = "left-3 top-3",
}: ChinaExploreMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>>(
    new Map(),
  );
  const [mapReady, setMapReady] = useState(false);
  const [basemap, setBasemap] = useState<BasemapStyle>("street");
  const onHoverSlugRef = useRef(onHoverSlug);
  const onSelectSlugRef = useRef(onSelectSlug);
  useEffect(() => {
    onHoverSlugRef.current = onHoverSlug;
    onSelectSlugRef.current = onSelectSlug;
  }, [onHoverSlug, onSelectSlug]);

  const selectedItem = useMemo(
    () => items.find((i) => i.trail.slug === selectedSlug) ?? null,
    [items, selectedSlug],
  );

  const bounds = useMemo(() => computeItemsBounds(items), [items]);

  const fitAll = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.fitBounds(bounds, {
      padding: { top: 56, right: 56, bottom: 88, left: 56 },
      maxZoom: 12,
      duration: 500,
    });
  }, [bounds]);

  // Initialize MapLibre GL JS instance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new maplibregl.Map({
      container,
      style: createRasterStyle("street"),
      bounds,
      fitBoundsOptions: {
        padding: { top: 56, right: 56, bottom: 88, left: 56 },
        maxZoom: 12,
      },
      attributionControl: { compact: true },
    });

    map.on("load", () => {
      setMapReady(true);
    });

    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (target && target.closest("[data-explore-pin='true']")) {
        return;
      }
      if (map.getLayer("explore-trails-hit")) {
        const hitFeatures = map.queryRenderedFeatures(e.point, {
          layers: ["explore-trails-hit"],
        });
        const hitSlug = hitFeatures[0]?.properties?.slug;
        if (typeof hitSlug === "string" && hitSlug.length > 0) {
          onSelectSlugRef.current(hitSlug);
          return;
        }
      }
      onSelectSlugRef.current(null);
    });

    mapRef.current = map;
    const activeMarkers = markersRef.current;

    return () => {
      activeMarkers.forEach(({ marker }) => marker.remove());
      activeMarkers.clear();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch basemap tiles (OpenTopoMap vs OpenStreetMap)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    setMapReady(false);
    map.setStyle(createRasterStyle(basemap));
    map.once("styledata", () => {
      setMapReady(true);
    });
  }, [basemap]);

  // Render high-resolution trail lines and hit targets on the map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const features: GeoJSON.Feature<GeoJSON.MultiLineString>[] = items.map(
      (item) => ({
        type: "Feature",
        properties: {
          slug: item.trail.slug,
          color: getDifficultyColor(item.trail.difficulty),
          isActive:
            item.trail.slug === selectedSlug || item.trail.slug === hoveredSlug
              ? 1
              : 0,
          isDimmed:
            selectedSlug !== null && item.trail.slug !== selectedSlug ? 1 : 0,
        },
        geometry: {
          type: "MultiLineString",
          coordinates:
            item.trackPaths.length > 0
              ? item.trackPaths
              : [item.trail.overview_geom.coordinates],
        },
      }),
    );

    const collection: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features,
    };

    const existingSource = map.getSource("explore-trails") as
      | maplibregl.GeoJSONSource
      | undefined;

    if (existingSource) {
      existingSource.setData(collection);
    } else {
      map.addSource("explore-trails", {
        type: "geojson",
        data: collection,
      });

      map.addLayer({
        id: "explore-trails-casing",
        type: "line",
        source: "explore-trails",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#FFFFFF",
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            7,
            ["case", ["==", ["get", "isActive"], 1], 5.5, 3.5],
            13,
            ["case", ["==", ["get", "isActive"], 1], 8.5, 6.5],
          ],
          "line-opacity": ["case", ["==", ["get", "isDimmed"], 1], 0.35, 0.9],
        },
      });

      map.addLayer({
        id: "explore-trails-line",
        type: "line",
        source: "explore-trails",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            7,
            ["case", ["==", ["get", "isActive"], 1], 3.5, 2],
            13,
            ["case", ["==", ["get", "isActive"], 1], 5.5, 4],
          ],
          "line-opacity": ["case", ["==", ["get", "isDimmed"], 1], 0.35, 0.95],
        },
      });

      map.addLayer({
        id: "explore-trails-hit",
        type: "line",
        source: "explore-trails",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#000000",
          "line-width": 14,
          "line-opacity": 0,
        },
      });

      map.on("mouseenter", "explore-trails-hit", (e) => {
        map.getCanvas().style.cursor = "pointer";
        const slug = e.features?.[0]?.properties?.slug;
        if (typeof slug === "string" && slug.length > 0) {
          onHoverSlugRef.current(slug);
        }
      });

      map.on("mousemove", "explore-trails-hit", (e) => {
        const slug = e.features?.[0]?.properties?.slug;
        if (typeof slug === "string" && slug.length > 0) {
          onHoverSlugRef.current(slug);
        }
      });

      map.on("mouseleave", "explore-trails-hit", () => {
        map.getCanvas().style.cursor = "";
        onHoverSlugRef.current(null);
      });
    }
  }, [items, hoveredSlug, selectedSlug, mapReady]);

  // Render interactive WGS-84 trail pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current.clear();

    for (const item of items) {
      const { trail, centerCoord } = item;
      const el = document.createElement("button");
      el.type = "button";
      el.dataset.explorePin = "true";
      el.setAttribute("aria-label", `${trail.name_en} (${trail.distance_km} km)`);
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.width = "26px";
      el.style.height = "26px";
      el.style.borderRadius = "9999px";
      el.style.border = "2.5px solid #FFFFFF";
      el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.32)";
      el.style.cursor = "pointer";
      el.style.transition = "transform 120ms ease, background-color 120ms ease";
      el.title = `${trail.name_en} (${trail.distance_km} km)`;
      el.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;

      el.addEventListener("mouseenter", () => onHoverSlug(trail.slug));
      el.addEventListener("mouseleave", () => onHoverSlug(null));
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectSlug(trail.slug);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([centerCoord[0], centerCoord[1]])
        .addTo(map);

      markersRef.current.set(trail.slug, { marker, el });
    }
  }, [items, onHoverSlug, onSelectSlug]);

  // Sync pin difficulty color and active/hover visual state without recreating markers
  useEffect(() => {
    for (const item of items) {
      const entry = markersRef.current.get(item.trail.slug);
      if (!entry) continue;
      const isSelected = item.trail.slug === selectedSlug;
      const isHovered = item.trail.slug === hoveredSlug;

      entry.el.style.backgroundColor = getDifficultyColor(item.trail.difficulty);
      entry.el.style.color = "#FFFFFF";
      entry.el.style.transform = isSelected
        ? "scale(1.2)"
        : isHovered
          ? "scale(1.12)"
          : "scale(1)";
      entry.el.style.boxShadow = isSelected
        ? "0 0 0 2.5px #181A18, 0 3px 10px rgba(0,0,0,0.4)"
        : "0 2px 8px rgba(0,0,0,0.32)";
      entry.el.style.zIndex = isSelected ? "30" : isHovered ? "20" : "10";
    }
  }, [items, hoveredSlug, selectedSlug]);

  // Smoothly frame the selected trail's refined route corridor when clicked
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedItem) return;
    map.fitBounds(computeTrailBounds(selectedItem), {
      padding: { top: 80, right: 80, bottom: 140, left: 80 },
      maxZoom: 13.5,
      duration: 550,
    });
  }, [selectedItem]);

  // Re-fit bounds when filtered item list changes
  const itemKeys = useMemo(() => items.map((i) => i.trail.slug).join(","), [items]);
  useEffect(() => {
    if (!selectedSlug) {
      fitAll();
    }
  }, [itemKeys, fitAll, selectedSlug]);

  return (
    <div className="relative flex h-full min-h-[420px] w-full flex-col overflow-hidden rounded-2xl border border-[#E2E4DD] bg-[#E8EFE4] sm:min-h-[520px]">
      {/* Top-Left Basemap Toggle & Legend */}
      <div
        className={`pointer-events-none absolute right-14 z-20 flex flex-wrap items-center gap-2 ${topControlsClassName}`}
      >
        {topLeftSlot && <div className="pointer-events-auto">{topLeftSlot}</div>}
        <button
          type="button"
          onClick={() => setBasemap((prev) => (prev === "topo" ? "street" : "topo"))}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#1C201C] shadow-xs backdrop-blur-sm transition hover:border-[#2C5601] hover:bg-white"
        >
          <Layers className="h-3.5 w-3.5 text-[#2C5601]" />
          <span>{basemap === "topo" ? "OpenTopoMap" : "OpenStreetMap"}</span>
        </button>

        <div className="pointer-events-auto hidden items-center gap-2.5 rounded-full border border-[#E2E4DD] bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-[#555D56] shadow-xs backdrop-blur-sm sm:inline-flex">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2E7D32]" />
            Easy
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#1D6FA5]" />
            Moderate
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#B82929]" />
            Challenging
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2A2F2A]" />
            Strenuous
          </span>
        </div>
      </div>

      {/* Top-Right Map Zoom & Fit Controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
          aria-label="Zoom in map"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-xs backdrop-blur-sm transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
          aria-label="Zoom out map"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-xs backdrop-blur-sm transition hover:bg-white"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectSlug(null);
            fitAll();
          }}
          aria-label="Reset map view"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-xs backdrop-blur-sm transition hover:bg-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Geographically Accurate MapLibre GL JS Canvas */}
      <div ref={containerRef} className="h-full min-h-[420px] w-full flex-1 sm:min-h-[520px]" />

      {/* Bottom Floating AllTrails Preview Card when a Pin is Selected */}
      {selectedItem && (
        <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-md rounded-2xl border border-[#E2E4DD] bg-white p-3 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#EFEFE9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.heroImage}
                alt={selectedItem.heroAlt}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    getDifficultyMeta(selectedItem.trail.difficulty)
                      .badgeClasses
                  }`}
                >
                  {getDifficultyMeta(selectedItem.trail.difficulty).label}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSlug(null)}
                  aria-label="Close map trail preview"
                  className="rounded-full p-1 text-[#737B74] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <h3 className="mt-1 truncate text-sm font-bold text-[#1C201C]">
                {selectedItem.trail.name_en}
              </h3>
              <p className="font-cjk truncate text-xs text-[#555D56]">
                {selectedItem.trail.name_zh} ·{" "}
                <span className="font-mono text-[10px]">
                  {formatWgs84Coords(
                    selectedItem.centerCoord[0],
                    selectedItem.centerCoord[1],
                  )}
                </span>
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#555D56] tabular-nums">
                  {selectedItem.trail.distance_km} km · +
                  {selectedItem.trail.elevation_gain_m} m
                </span>
                <Link
                  href={`${trailHrefPrefix}/${selectedItem.trail.slug}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2C5601] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#214201]"
                >
                  View Trail Guide
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
