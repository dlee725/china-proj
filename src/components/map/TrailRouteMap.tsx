"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Camera, Layers, Loader2, Maximize2, Minimize2, X } from "lucide-react";
import type { Poi, Stage, Trail } from "@/lib/schemas";
import type { ElevationProfilePoint } from "@/lib/geo/trail-utils";
import type { OsmPoi } from "@/app/api/osm/nearby/route";
import {
  getTrailPhotoHotspots,
  type TrailPhotoHotspot,
} from "@/lib/trail-photo-hotspots";

interface TrailRouteMapProps {
  trail: Trail;
  stages: Stage[];
  pois: Poi[];
  hoveredPoint: ElevationProfilePoint | null;
  selectedStageNumber: number | null;
  selectedPoiId: string | null;
  onSelectPoi?: (poiId: string | null) => void;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function poiCategoryColor(category: Poi["category"]): string {
  switch (category) {
    case "trailhead":
      return "#2C5601";
    case "viewpoint":
      return "#1D6FA5";
    case "emergency_exit":
      return "#B82929";
    case "water_source":
      return "#0E7490";
    default:
      return "#9A5B13";
  }
}

function OsmMapCanvas({
  trail,
  stages,
  pois,
  osmPois,
  photoHotspots,
  showWaypoints,
  showOsmPois,
  showPhotos,
  hoveredPoint,
  selectedStageNumber,
  selectedPoiId,
  onSelectPoi,
  onOpenPhoto,
  heightClass,
}: {
  trail: Trail;
  stages: Stage[];
  pois: Poi[];
  osmPois: OsmPoi[];
  photoHotspots: TrailPhotoHotspot[];
  showWaypoints: boolean;
  showOsmPois: boolean;
  showPhotos: boolean;
  hoveredPoint: ElevationProfilePoint | null;
  selectedStageNumber: number | null;
  selectedPoiId: string | null;
  onSelectPoi?: (poiId: string | null) => void;
  onOpenPhoto?: (photo: TrailPhotoHotspot) => void;
  heightClass: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const poiMarkersRef = useRef<maplibregl.Marker[]>([]);
  const osmMarkersRef = useRef<maplibregl.Marker[]>([]);
  const photoMarkersRef = useRef<maplibregl.Marker[]>([]);
  const hoverMarkerRef = useRef<maplibregl.Marker | null>(null);

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.stage_number - b.stage_number),
    [stages],
  );

  const stageFeatures = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: sortedStages.map((stage) => ({
        type: "Feature" as const,
        properties: {
          stage_number: stage.stage_number,
          name_en: stage.name_en,
          color:
            selectedStageNumber === null
              ? stage.stage_number === 1
                ? "#2C5601"
                : "#D95D39"
              : selectedStageNumber === stage.stage_number
                ? "#D95D39"
                : "#9CA3AF",
        },
        geometry: {
          type: "LineString" as const,
          coordinates: stage.track_geom.coordinates.map(([lng, lat]) => [
            lng,
            lat,
          ]),
        },
      })),
    }),
    [selectedStageNumber, sortedStages],
  );

  // Initialize OpenStreetMap MapLibre instance
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const allCoords = sortedStages.flatMap((s) =>
      s.track_geom.coordinates.map(
        ([lng, lat]) => [lng, lat] as [number, number],
      ),
    );
    const fallbackCenter = (trail.overview_geom.coordinates[0] ?? [
      100.11, 27.21,
    ]) as [number, number];
    const center =
      allCoords[Math.floor(allCoords.length / 2)] ?? fallbackCenter;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          topo: {
            type: "raster",
            tiles: ["https://a.tile.opentopomap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution:
              "&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap (CC-BY-SA)",
          },
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "base-topo",
            type: "raster",
            source: "topo",
            layout: { visibility: "visible" },
          },
          {
            id: "base-osm",
            type: "raster",
            source: "osm",
            layout: { visibility: "none" },
          },
        ],
      },
      center,
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "bottom-right");

    map.on("load", () => {
      map.addSource("trail-stages", {
        type: "geojson",
        data: stageFeatures,
      });

      map.addLayer({
        id: "trail-stages-outline",
        type: "line",
        source: "trail-stages",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#FFFFFF",
          "line-width": 7,
          "line-opacity": 0.92,
        },
      });

      map.addLayer({
        id: "trail-stages-line",
        type: "line",
        source: "trail-stages",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 4.2,
        },
      });

      if (allCoords.length >= 2) {
        const bounds = allCoords.reduce(
          (b, coord) => b.extend(coord),
          new maplibregl.LngLatBounds(allCoords[0], allCoords[0]),
        );
        map.fitBounds(bounds, { padding: 48, duration: 0 });
      }
    });

    mapRef.current = map;

    return () => {
      poiMarkersRef.current.forEach((m) => m.remove());
      poiMarkersRef.current = [];
      osmMarkersRef.current.forEach((m) => m.remove());
      osmMarkersRef.current = [];
      photoMarkersRef.current.forEach((m) => m.remove());
      photoMarkersRef.current = [];
      hoverMarkerRef.current?.remove();
      hoverMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trail.id]);

  // Update stage highlight & zoom when selectedStageNumber changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const src = map.getSource("trail-stages") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (src) {
      src.setData(stageFeatures);
    }

    const targetStages =
      selectedStageNumber === null
        ? sortedStages
        : sortedStages.filter((s) => s.stage_number === selectedStageNumber);
    const coords = targetStages.flatMap((s) =>
      s.track_geom.coordinates.map(
        ([lng, lat]) => [lng, lat] as [number, number],
      ),
    );
    if (coords.length >= 2) {
      const bounds = coords.reduce(
        (b, coord) => b.extend(coord),
        new maplibregl.LngLatBounds(coords[0], coords[0]),
      );
      map.fitBounds(bounds, { padding: 54, duration: 650 });
    }
  }, [selectedStageNumber, sortedStages, stageFeatures]);

  // Sync elevation hover dot on OpenStreetMap
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!hoveredPoint) {
      hoverMarkerRef.current?.remove();
      hoverMarkerRef.current = null;
      return;
    }

    if (!hoverMarkerRef.current) {
      const el = document.createElement("div");
      el.style.width = "16px";
      el.style.height = "16px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#5A8F1D";
      el.style.border = "3px solid #FFFFFF";
      el.style.boxShadow = "0 0 0 5px rgba(90, 143, 29, 0.3)";
      hoverMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([hoveredPoint.lng, hoveredPoint.lat])
        .addTo(map);
    } else {
      hoverMarkerRef.current.setLngLat([hoveredPoint.lng, hoveredPoint.lat]);
    }
  }, [hoveredPoint]);

  // Render curated trail POI markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    poiMarkersRef.current.forEach((m) => m.remove());
    poiMarkersRef.current = [];

    if (!showWaypoints) return;

    for (const poi of pois) {
      const [lng, lat] = poi.location.coordinates;
      const color = poiCategoryColor(poi.category);
      const isSelected = selectedPoiId === poi.id;

      const popup = new maplibregl.Popup({ offset: 18 }).setHTML(
        `<div style="font-family:system-ui,sans-serif;max-width:230px;padding:2px;">
          <div style="font-size:10px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(poi.category.replaceAll("_", " "))}${poi.elevation_m !== null ? ` · ${poi.elevation_m}m` : ""}</div>
          <div style="font-weight:700;margin-top:2px;color:#1C201C;">${escapeHtml(poi.name_en)}</div>
          <div style="font-size:12px;color:#555D56;">${escapeHtml(poi.name_zh)}</div>
          <div style="font-size:11px;color:#555D56;margin-top:4px;line-height:1.4;">${escapeHtml(poi.notes_en)}</div>
        </div>`,
      );

      const marker = new maplibregl.Marker({
        color: isSelected ? "#1C201C" : color,
      })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map);

      marker.getElement().addEventListener("click", () => {
        onSelectPoi?.(poi.id);
      });

      if (isSelected) {
        marker.togglePopup();
        map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 13.5), duration: 500 });
      }

      poiMarkersRef.current.push(marker);
    }
  }, [onSelectPoi, pois, selectedPoiId, showWaypoints]);

  // Render live OpenStreetMap Overpass POIs
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    osmMarkersRef.current.forEach((m) => m.remove());
    osmMarkersRef.current = [];

    if (!showOsmPois) return;

    for (const item of osmPois) {
      const el = document.createElement("div");
      el.style.width = "11px";
      el.style.height = "11px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#0284C7";
      el.style.border = "2px solid #FFFFFF";
      el.style.boxShadow = "0 1px 4px rgba(0,0,0,0.35)";
      el.style.cursor = "pointer";

      const popup = new maplibregl.Popup({ offset: 12 }).setHTML(
        `<div style="font-family:system-ui,sans-serif;max-width:210px;padding:2px;">
          <div style="font-size:10px;font-weight:700;color:#0284C7;text-transform:uppercase;">OpenStreetMap · ${escapeHtml(item.category)}</div>
          <div style="font-weight:700;margin-top:2px;color:#1C201C;">${escapeHtml(item.name)}</div>
          ${item.elevation ? `<div style="font-size:11px;color:#555D56;margin-top:2px;">Elevation: ${escapeHtml(item.elevation)} m</div>` : ""}
        </div>`,
      );

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([item.lng, item.lat])
        .setPopup(popup)
        .addTo(map);
      osmMarkersRef.current.push(marker);
    }
  }, [osmPois, showOsmPois]);

  // Render geolocated photo hotspot markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    photoMarkersRef.current.forEach((m) => m.remove());
    photoMarkersRef.current = [];

    if (!showPhotos) return;

    for (const photo of photoHotspots) {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", photo.caption_en);
      el.style.width = "26px";
      el.style.height = "26px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#D95D39";
      el.style.border = "2.5px solid #FFFFFF";
      el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.35)";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.cursor = "pointer";
      el.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;

      const popupNode = document.createElement("div");
      popupNode.style.fontFamily = "system-ui, sans-serif";
      popupNode.style.width = "210px";
      popupNode.innerHTML = `
        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.caption_en)}" style="width:100%;height:125px;object-fit:cover;border-radius:8px;display:block;" />
        <div style="font-weight:700;font-size:12px;color:#1C201C;margin-top:6px;line-height:1.3;">${escapeHtml(photo.caption_en)}</div>
        ${photo.ele ? `<div style="font-size:11px;color:#555D56;margin-top:2px;">${Math.round(photo.ele)} m</div>` : ""}
      `;

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.textContent = "View Full Photo";
      openBtn.style.marginTop = "6px";
      openBtn.style.width = "100%";
      openBtn.style.padding = "5px 8px";
      openBtn.style.borderRadius = "9999px";
      openBtn.style.border = "none";
      openBtn.style.backgroundColor = "#2C5601";
      openBtn.style.color = "#FFFFFF";
      openBtn.style.fontSize = "11px";
      openBtn.style.fontWeight = "700";
      openBtn.style.cursor = "pointer";
      openBtn.addEventListener("click", () => {
        onOpenPhoto?.(photo);
      });
      popupNode.appendChild(openBtn);

      const popup = new maplibregl.Popup({ offset: 16 }).setDOMContent(popupNode);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([photo.lng, photo.lat])
        .setPopup(popup)
        .addTo(map);
      photoMarkersRef.current.push(marker);
    }
  }, [onOpenPhoto, photoHotspots, showPhotos]);

  return <div ref={containerRef} className={heightClass} />;
}

export function TrailRouteMap({
  trail,
  stages,
  pois,
  hoveredPoint,
  selectedStageNumber,
  selectedPoiId,
  onSelectPoi,
}: TrailRouteMapProps) {
  const [showWaypoints, setShowWaypoints] = useState(true);
  const [showPhotos, setShowPhotos] = useState(true);
  const [showOsmPois, setShowOsmPois] = useState(false);
  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmLoadedOnce, setOsmLoadedOnce] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<TrailPhotoHotspot | null>(
    null,
  );

  const photoHotspots = useMemo(
    () => getTrailPhotoHotspots(trail.slug),
    [trail.slug],
  );

  const bbox = useMemo(() => {
    const coords = stages.flatMap((s) =>
      s.track_geom.coordinates.map(([lng, lat]) => [lng, lat] as [number, number]),
    );
    const lons = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    const pad = 0.02;
    return {
      minLng: Math.min(...lons) - pad,
      maxLng: Math.max(...lons) + pad,
      minLat: Math.min(...lats) - pad,
      maxLat: Math.max(...lats) + pad,
    };
  }, [stages]);

  const handleToggleOsmPois = async () => {
    const next = !showOsmPois;
    setShowOsmPois(next);
    if (next && !osmLoadedOnce) {
      setOsmLoading(true);
      try {
        const params = new URLSearchParams({
          minLat: bbox.minLat.toFixed(5),
          minLng: bbox.minLng.toFixed(5),
          maxLat: bbox.maxLat.toFixed(5),
          maxLng: bbox.maxLng.toFixed(5),
        });
        const res = await fetch(`/api/osm/nearby?${params.toString()}`);
        if (res.ok) {
          const data = (await res.json()) as { pois?: OsmPoi[] };
          setOsmPois(data.pois ?? []);
        }
      } catch {
        // Keep graceful empty state if Overpass is temporarily unreachable
      } finally {
        setOsmLoading(false);
        setOsmLoadedOnce(true);
      }
    }
  };

  const renderMapContainer = (isModal: boolean) => (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#E2E4DD] bg-[#E8EFE4] ${
        isModal ? "h-[78vh] w-full" : "h-[280px] w-full shadow-2xs sm:h-[360px]"
      }`}
    >
      {/* Top-Left Layer Toggles */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowWaypoints((prev) => !prev)}
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-xs transition ${
            showWaypoints
              ? "border-[#2C5601] bg-[#2C5601] text-white"
              : "border-[#D1D5CB] bg-white/95 text-[#555D56]"
          }`}
        >
          Waypoints ({pois.length})
        </button>

        {photoHotspots.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPhotos((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-xs transition ${
              showPhotos
                ? "border-[#D95D39] bg-[#D95D39] text-white"
                : "border-[#D1D5CB] bg-white/95 text-[#1C201C] hover:border-[#D95D39]"
            }`}
          >
            <Camera className="h-3 w-3" />
            <span>Photos ({photoHotspots.length})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleToggleOsmPois()}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-xs transition ${
            showOsmPois
              ? "border-[#0284C7] bg-[#0284C7] text-white"
              : "border-[#D1D5CB] bg-white/95 text-[#1C201C] hover:border-[#0284C7]"
          }`}
        >
          {osmLoading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Layers className="h-3 w-3" />
          )}
          <span>
            OSM Layer{osmLoadedOnce ? ` (${osmPois.length})` : ""}
          </span>
        </button>
      </div>

      {/* Top-Right Fullscreen Expand Button */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-label={isModal ? "Exit fullscreen map" : "Expand route map"}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-sm hover:bg-[#F6F6F3]"
      >
        {isModal ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Live Synced Elevation Pill */}
      {hoveredPoint && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg bg-[#1C201C]/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-white shadow-md tabular-nums">
          {hoveredPoint.distanceKm.toFixed(1)} km · {hoveredPoint.elevationM} m
        </div>
      )}

      <OsmMapCanvas
        trail={trail}
        stages={stages}
        pois={pois}
        osmPois={osmPois}
        photoHotspots={photoHotspots}
        showWaypoints={showWaypoints}
        showOsmPois={showOsmPois}
        showPhotos={showPhotos}
        hoveredPoint={hoveredPoint}
        selectedStageNumber={selectedStageNumber}
        selectedPoiId={selectedPoiId}
        onSelectPoi={onSelectPoi}
        onOpenPhoto={setLightboxPhoto}
        heightClass="h-full w-full"
      />
    </div>
  );

  return (
    <>
      {!expanded && renderMapContainer(false)}

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded trail route map for ${trail.name_en}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-5xl rounded-3xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h3 className="text-base font-bold text-[#1C201C]">
                  {trail.name_en} — OpenStreetMap Route
                </h3>
                <p className="font-cjk text-xs text-[#555D56]">
                  {trail.name_zh} · Recorded GPS Track &amp; Live OSM Layer
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded map modal"
                className="rounded-full border border-[#E2E4DD] p-2 text-[#1C201C] hover:bg-[#F6F6F3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderMapContainer(true)}
          </div>
        </div>
      )}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption_en}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo lightbox"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/65 p-2 text-white hover:bg-black/85"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption_en}
              className="max-h-[75vh] w-full bg-[#1C201C] object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <p className="text-sm font-bold text-[#1C201C]">
                  {lightboxPhoto.caption_en}
                </p>
              </div>
              {lightboxPhoto.ele && (
                <span className="rounded-full bg-[#F6F6F3] px-3 py-1 font-mono text-xs font-semibold text-[#1C201C]">
                  {Math.round(lightboxPhoto.ele)} m
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
