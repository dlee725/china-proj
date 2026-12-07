"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Copy,
  Download,
  Eye,
  EyeOff,
  FileUp,
  Hand,
  Layers,
  Magnet,
  MapPin,
  PenTool,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  buildTracedGeoJson,
  buildTracedGpxXml,
  computeTracedDistanceKm,
  parseReferenceTrackFile,
  type TracedPoint,
  type TracedWaypoint,
} from "@/lib/geo/gpx-io";
import { Toast } from "@/components/ui/Toast";

export interface BuiltInReferencePreset {
  slug: string;
  label: string;
  points: TracedPoint[];
}

interface OsmTrailTracerProps {
  presets: BuiltInReferencePreset[];
}

type ToolMode = "trace" | "waypoint" | "pan";
type BaseMapStyle = "osm" | "topo";

export function OsmTrailTracer({ presets }: OsmTrailTracerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const vertexMarkersRef = useRef<maplibregl.Marker[]>([]);
  const waypointMarkersRef = useRef<maplibregl.Marker[]>([]);

  const [toolMode, setToolMode] = useState<ToolMode>("trace");
  const [baseStyle, setBaseStyle] = useState<BaseMapStyle>("osm");
  const [showHikingOverlay, setShowHikingOverlay] = useState(true);
  const [snapToOsm, setSnapToOsm] = useState(true);
  const [snapping, setSnapping] = useState(false);

  // Reference track state
  const [referenceName, setReferenceName] = useState<string>(
    presets[0]?.label ?? "No Reference Loaded",
  );
  const [referencePoints, setReferencePoints] = useState<TracedPoint[]>(
    presets[0]?.points ?? [],
  );
  const [showReference, setShowReference] = useState(true);

  // Traced track state + undo/redo stacks
  const [trackNameEn, setTrackNameEn] = useState("Tiger Leaping Gorge Traced");
  const [trackNameZh, setTrackNameZh] = useState("虎跳峡高路手绘轨迹");
  const [points, setPoints] = useState<TracedPoint[]>([]);
  const [undoStack, setUndoStack] = useState<TracedPoint[][]>([]);
  const [redoStack, setRedoStack] = useState<TracedPoint[][]>([]);

  // Waypoints state
  const [waypoints, setWaypoints] = useState<TracedWaypoint[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs for latest state inside MapLibre event handlers
  const toolModeRef = useRef(toolMode);
  const snapToOsmRef = useRef(snapToOsm);
  const pointsRef = useRef(points);

  useEffect(() => {
    toolModeRef.current = toolMode;
  }, [toolMode]);

  useEffect(() => {
    snapToOsmRef.current = snapToOsm;
  }, [snapToOsm]);

  useEffect(() => {
    pointsRef.current = points;
  }, [points]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  const commitPoints = useCallback((nextPoints: TracedPoint[]) => {
    setUndoStack((prev) => [...prev.slice(-40), pointsRef.current]);
    setRedoStack([]);
    setPoints(nextPoints);
  }, []);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, points]);
    setUndoStack((u) => u.slice(0, -1));
    setPoints(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, points]);
    setRedoStack((r) => r.slice(0, -1));
    setPoints(next);
  };

  const handleClear = () => {
    if (points.length === 0) return;
    commitPoints([]);
    showToast("Cleared traced path");
  };

  const handleReverse = () => {
    if (points.length < 2) return;
    commitPoints([...points].reverse());
    showToast("Reversed track direction");
  };

  const distanceKm = useMemo(() => computeTracedDistanceKm(points), [points]);
  const referenceDistanceKm = useMemo(
    () => computeTracedDistanceKm(referencePoints),
    [referencePoints],
  );

  // Snap segment along OSM footpaths using OSRM foot routing (falls back cleanly to direct line)
  const appendPointWithOptionalSnap = useCallback(
    async (clicked: TracedPoint) => {
      const current = pointsRef.current;
      if (current.length === 0 || !snapToOsmRef.current) {
        commitPoints([...current, clicked]);
        return;
      }

      const prev = current[current.length - 1];
      setSnapping(true);
      try {
        const url = `https://router.project-osrm.org/route/v1/foot/${prev.lng.toFixed(6)},${prev.lat.toFixed(6)};${clicked.lng.toFixed(6)},${clicked.lat.toFixed(6)}?overview=full&geometries=geojson`;
        const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
        if (res.ok) {
          const data = (await res.json()) as {
            routes?: Array<{
              geometry?: { coordinates?: [number, number][] };
            }>;
          };
          const coords = data.routes?.[0]?.geometry?.coordinates;
          if (coords && coords.length >= 2) {
            const snappedSegment: TracedPoint[] = coords
              .slice(1)
              .map(([lng, lat]) => ({ lng, lat }));
            commitPoints([...current, ...snappedSegment]);
            return;
          }
        }
      } catch {
        // Fallback to direct vertex if OSRM is unreachable or off-network
      } finally {
        setSnapping(false);
      }

      commitPoints([...current, clicked]);
    },
    [commitPoints],
  );

  const fitMapToPoints = useCallback((pts: TracedPoint[]) => {
    const map = mapRef.current;
    if (!map || pts.length === 0) return;
    if (pts.length === 1) {
      map.flyTo({ center: [pts[0].lng, pts[0].lat], zoom: 14, duration: 500 });
      return;
    }
    const bounds = pts.reduce(
      (b, p) => b.extend([p.lng, p.lat]),
      new maplibregl.LngLatBounds([pts[0].lng, pts[0].lat], [pts[0].lng, pts[0].lat]),
    );
    map.fitBounds(bounds, { padding: 64, duration: 600 });
  }, []);

  // Initialize MapLibre GL JS with OSM + OpenTopoMap + Waymarked Hiking Trails
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const initialCenter: [number, number] =
      referencePoints.length > 0
        ? [
            referencePoints[Math.floor(referencePoints.length / 2)].lng,
            referencePoints[Math.floor(referencePoints.length / 2)].lat,
          ]
        : [100.1113, 27.2099];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors",
          },
          topo: {
            type: "raster",
            tiles: ["https://a.tile.opentopomap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenTopoMap (CC-BY-SA)",
          },
          hiking: {
            type: "raster",
            tiles: ["https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png"],
            tileSize: 256,
          },
        },
        layers: [
          {
            id: "base-osm",
            type: "raster",
            source: "osm",
            layout: { visibility: "visible" },
          },
          {
            id: "base-topo",
            type: "raster",
            source: "topo",
            layout: { visibility: "none" },
          },
          {
            id: "overlay-hiking",
            type: "raster",
            source: "hiking",
            layout: { visibility: "visible" },
            paint: { "raster-opacity": 0.85 },
          },
        ],
      },
      center: initialCenter,
      zoom: 13,
    });

    map.addControl(new maplibregl.NavigationControl(), "bottom-right");

    map.on("load", () => {
      // Reference track source & layer (dashed blue)
      map.addSource("reference-track", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: referencePoints.map((p) => [p.lng, p.lat]),
          },
        },
      });

      map.addLayer({
        id: "reference-track-line",
        type: "line",
        source: "reference-track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#0284C7",
          "line-width": 4,
          "line-dasharray": [2, 1.5],
          "line-opacity": 0.75,
        },
      });

      // User traced track source & layers (bold orange/red with white halo)
      map.addSource("traced-track", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: [] },
        },
      });

      map.addLayer({
        id: "traced-track-halo",
        type: "line",
        source: "traced-track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#FFFFFF",
          "line-width": 7,
          "line-opacity": 0.95,
        },
      });

      map.addLayer({
        id: "traced-track-line",
        type: "line",
        source: "traced-track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#D95D39",
          "line-width": 4,
        },
      });

      if (referencePoints.length >= 2) {
        const bounds = referencePoints.reduce(
          (b, p) => b.extend([p.lng, p.lat]),
          new maplibregl.LngLatBounds(
            [referencePoints[0].lng, referencePoints[0].lat],
            [referencePoints[0].lng, referencePoints[0].lat],
          ),
        );
        map.fitBounds(bounds, { padding: 64, duration: 0 });
      }
    });

    map.on("click", (e) => {
      const mode = toolModeRef.current;
      const lng = Number(e.lngLat.lng.toFixed(6));
      const lat = Number(e.lngLat.lat.toFixed(6));

      if (mode === "trace") {
        void appendPointWithOptionalSnap({ lng, lat });
      } else if (mode === "waypoint") {
        const idx = Date.now().toString(36);
        setWaypoints((prev) => [
          ...prev,
          {
            id: `wpt-${idx}`,
            name_en: `Waypoint ${prev.length + 1}`,
            name_zh: `路点 ${prev.length + 1}`,
            lng,
            lat,
          },
        ]);
        showToast("Dropped waypoint");
      }
    });

    mapRef.current = map;

    return () => {
      vertexMarkersRef.current.forEach((m) => m.remove());
      vertexMarkersRef.current = [];
      waypointMarkersRef.current.forEach((m) => m.remove());
      waypointMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update cursor style based on toolMode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor =
      toolMode === "pan" ? "grab" : "crosshair";
  }, [toolMode]);

  // Toggle base map layers & Waymarked hiking overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    map.setLayoutProperty(
      "base-osm",
      "visibility",
      baseStyle === "osm" ? "visible" : "none",
    );
    map.setLayoutProperty(
      "base-topo",
      "visibility",
      baseStyle === "topo" ? "visible" : "none",
    );
    map.setLayoutProperty(
      "overlay-hiking",
      "visibility",
      showHikingOverlay ? "visible" : "none",
    );
  }, [baseStyle, showHikingOverlay]);

  // Update reference track geometry & visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("reference-track") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (src) {
      src.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: referencePoints.map((p) => [p.lng, p.lat]),
        },
      });
    }
    if (map.getLayer("reference-track-line")) {
      map.setLayoutProperty(
        "reference-track-line",
        "visibility",
        showReference ? "visible" : "none",
      );
    }
  }, [referencePoints, showReference]);

  // Update traced track polyline & draggable vertex handles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const src = map.getSource("traced-track") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (src) {
      src.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: points.map((p) => [p.lng, p.lat]),
        },
      });
    }

    vertexMarkersRef.current.forEach((m) => m.remove());
    vertexMarkersRef.current = [];

    // Show draggable handles on key vertices (if OSRM snapped many points, thin handles to <= 60 while keeping endpoints)
    const stride = points.length > 60 ? Math.ceil(points.length / 55) : 1;

    points.forEach((pt, idx) => {
      const isEndpoint = idx === 0 || idx === points.length - 1;
      if (!isEndpoint && idx % stride !== 0) return;

      const el = document.createElement("div");
      el.style.width = isEndpoint ? "14px" : "10px";
      el.style.height = isEndpoint ? "14px" : "10px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor =
        idx === 0
          ? "#2C5601"
          : idx === points.length - 1
            ? "#B82929"
            : "#D95D39";
      el.style.border = "2px solid #FFFFFF";
      el.style.boxShadow = "0 1px 4px rgba(0,0,0,0.35)";
      el.style.cursor = "move";
      el.title = `Point #${idx + 1} (drag to move, right-click to delete)`;

      el.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const next = pointsRef.current.filter((_, i) => i !== idx);
        commitPoints(next);
      });

      const marker = new maplibregl.Marker({ element: el, draggable: true })
        .setLngLat([pt.lng, pt.lat])
        .addTo(map);

      marker.on("dragend", () => {
        const ll = marker.getLngLat();
        const next = pointsRef.current.map((p, i) =>
          i === idx
            ? {
                ...p,
                lng: Number(ll.lng.toFixed(6)),
                lat: Number(ll.lat.toFixed(6)),
              }
            : p,
        );
        commitPoints(next);
      });

      vertexMarkersRef.current.push(marker);
    });
  }, [commitPoints, points]);

  // Render custom waypoint markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    waypointMarkersRef.current.forEach((m) => m.remove());
    waypointMarkersRef.current = [];

    for (const w of waypoints) {
      const marker = new maplibregl.Marker({ color: "#2C5601", draggable: true })
        .setLngLat([w.lng, w.lat])
        .addTo(map);

      marker.on("dragend", () => {
        const ll = marker.getLngLat();
        setWaypoints((prev) =>
          prev.map((item) =>
            item.id === w.id
              ? {
                  ...item,
                  lng: Number(ll.lng.toFixed(6)),
                  lat: Number(ll.lat.toFixed(6)),
                }
              : item,
          ),
        );
      });

      waypointMarkersRef.current.push(marker);
    }
  }, [waypoints]);

  const handleUploadReference = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseReferenceTrackFile(text, file.name);
    if (parsed.points.length < 2) {
      showToast("Could not find trackpoints in that file");
      return;
    }
    setReferenceName(parsed.name);
    setReferencePoints(parsed.points);
    setShowReference(true);
    fitMapToPoints(parsed.points);
    showToast(`Loaded reference: ${parsed.name} (${parsed.points.length} pts)`);
  };

  const handleLoadPreset = (slug: string) => {
    const preset = presets.find((p) => p.slug === slug);
    if (!preset) return;
    setReferenceName(preset.label);
    setReferencePoints(preset.points);
    setShowReference(true);
    fitMapToPoints(preset.points);
    showToast(`Loaded reference: ${preset.label}`);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportGpx = () => {
    if (points.length < 2) {
      showToast("Trace at least 2 points before exporting GPX");
      return;
    }
    const xml = buildTracedGpxXml({
      nameEn: trackNameEn || "Traced Trail",
      nameZh: trackNameZh || undefined,
      points,
      waypoints,
    });
    const slug =
      (trackNameEn || "traced-trail")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "traced-trail";
    triggerDownload(xml, `${slug}.gpx`, "application/gpx+xml");
    showToast(`Exported ${slug}.gpx (${points.length} pts)`);
  };

  const handleExportGeoJson = () => {
    if (points.length < 2) {
      showToast("Trace at least 2 points before exporting GeoJSON");
      return;
    }
    const json = buildTracedGeoJson({
      nameEn: trackNameEn || "Traced Trail",
      nameZh: trackNameZh || undefined,
      points,
      waypoints,
    });
    const slug =
      (trackNameEn || "traced-trail")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "traced-trail";
    triggerDownload(json, `${slug}.geojson`, "application/geo+json");
    showToast(`Exported ${slug}.geojson`);
  };

  const handleCopyCoordsJson = async () => {
    if (points.length < 2) {
      showToast("Trace at least 2 points first");
      return;
    }
    const coords = points.map((p) => [
      Number(p.lng.toFixed(6)),
      Number(p.lat.toFixed(6)),
    ]);
    try {
      await navigator.clipboard.writeText(JSON.stringify(coords));
      showToast(`Copied ${coords.length} [lng, lat] pairs to clipboard`);
    } catch {
      showToast("Clipboard unavailable");
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col lg:flex-row">
      {/* Left Studio Control Panel */}
      <aside className="flex w-full flex-col border-b border-[#E2E4DD] bg-white lg:h-full lg:w-[360px] lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {/* Header */}
          <div className="border-b border-[#E2E4DD] pb-3.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#2C5601]">
              OSM Trail Tracing Studio
            </p>
            <h1 className="mt-0.5 text-lg font-extrabold text-[#1C201C]">
              Trace GPX Along OpenStreetMap
            </h1>
            <p className="mt-1 text-xs text-[#555D56]">
              Click along the OSM trail to trace. Drag any dot to adjust;
              right-click a dot to delete it.
            </p>
          </div>

          {/* Track Metadata */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555D56]">
              New Track Name
            </label>
            <input
              type="text"
              value={trackNameEn}
              onChange={(e) => setTrackNameEn(e.target.value)}
              placeholder="Track Name (EN)"
              className="w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-1.5 text-xs font-semibold text-[#1C201C]"
            />
            <input
              type="text"
              value={trackNameZh}
              onChange={(e) => setTrackNameZh(e.target.value)}
              placeholder="轨迹名称（简体中文）"
              className="font-cjk w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-1.5 text-xs text-[#1C201C]"
            />
          </div>

          {/* Drawing Mode & Snap Toggle */}
          <div className="space-y-2.5 rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#555D56]">
              Tracing Tools
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "trace", label: "Trace", icon: PenTool },
                  { id: "waypoint", label: "Waypoint", icon: MapPin },
                  { id: "pan", label: "Pan", icon: Hand },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = toolMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setToolMode(m.id)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-[#2C5601] text-white shadow-xs"
                        : "bg-white text-[#555D56] ring-1 ring-[#E2E4DD] hover:text-[#1C201C]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSnapToOsm((prev) => !prev)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                snapToOsm
                  ? "border-[#2C5601] bg-[#E9F2DF] text-[#2C5601]"
                  : "border-[#D1D5CB] bg-white text-[#555D56]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Magnet className="h-3.5 w-3.5" />
                Snap to OSM Footpaths
              </span>
              <span className="font-mono text-[10px] uppercase">
                {snapping ? "Routing..." : snapToOsm ? "ON" : "OFF"}
              </span>
            </button>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                title="Undo"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D1D5CB] bg-white py-1.5 text-[11px] font-semibold text-[#1C201C] disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="Redo"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D1D5CB] bg-white py-1.5 text-[11px] font-semibold text-[#1C201C] disabled:opacity-40"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleReverse}
                disabled={points.length < 2}
                title="Reverse Direction"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D1D5CB] bg-white py-1.5 text-[11px] font-semibold text-[#1C201C] disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={points.length === 0}
                title="Clear Path"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 py-1.5 text-[11px] font-semibold text-red-700 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live Traced Stats */}
          <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
            <div className="rounded-xl border border-[#E2E4DD] bg-[#F6F6F3] px-3 py-2">
              <div className="font-sans text-[10px] font-bold uppercase text-[#555D56]">
                Traced Distance
              </div>
              <div className="mt-0.5 text-base font-extrabold text-[#D95D39]">
                {distanceKm.toFixed(2)} km
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E4DD] bg-[#F6F6F3] px-3 py-2">
              <div className="font-sans text-[10px] font-bold uppercase text-[#555D56]">
                Track Points
              </div>
              <div className="mt-0.5 text-base font-extrabold text-[#1C201C]">
                {points.length}
              </div>
            </div>
          </div>

          {/* Reference GPX / KML Overlay */}
          <div className="space-y-2.5 rounded-2xl border border-[#E2E4DD] bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                Reference Path (Blue Dashed)
              </span>
              <button
                type="button"
                onClick={() => setShowReference((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#555D56] hover:text-[#1C201C]"
              >
                {showReference ? (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Show
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-[#1C201C]">
              <div className="truncate font-semibold">{referenceName}</div>
              <div className="font-mono text-[11px] text-[#555D56]">
                {referencePoints.length} pts · {referenceDistanceKm.toFixed(2)} km
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.slug}
                  type="button"
                  onClick={() => handleLoadPreset(preset.slug)}
                  className="rounded-lg border border-[#D1D5CB] bg-[#F6F6F3] px-2 py-1 text-[11px] font-semibold text-[#1C201C] hover:border-[#0284C7]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#0284C7]/60 bg-sky-50/50 px-3 py-2 text-xs font-semibold text-[#0284C7] hover:bg-sky-50">
              <FileUp className="h-3.5 w-3.5" />
              <span>Upload .gpx / .kml Reference</span>
              <input
                type="file"
                accept=".gpx,.kml,.geojson,.json"
                onChange={(e) => void handleUploadReference(e)}
                className="hidden"
              />
            </label>
          </div>

          {/* Waypoints List */}
          {waypoints.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-[#E2E4DD] bg-white p-3">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#2C5601]">
                Waypoints ({waypoints.length})
              </span>
              <div className="space-y-2">
                {waypoints.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center gap-1.5 rounded-lg bg-[#F6F6F3] p-2 text-xs"
                  >
                    <input
                      type="text"
                      value={w.name_en}
                      onChange={(e) =>
                        setWaypoints((prev) =>
                          prev.map((item) =>
                            item.id === w.id
                              ? { ...item, name_en: e.target.value }
                              : item,
                          ),
                        )
                      }
                      className="min-w-0 flex-1 rounded border border-[#D1D5CB] bg-white px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setWaypoints((prev) =>
                          prev.filter((item) => item.id !== w.id),
                        )
                      }
                      className="text-red-600 hover:text-red-800"
                      aria-label="Delete waypoint"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Export Footer */}
        <div className="space-y-2 border-t border-[#E2E4DD] bg-[#F6F6F3] p-4">
          <button
            type="button"
            onClick={handleExportGpx}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2C5601] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#214201]"
          >
            <Download className="h-4 w-4" />
            <span>Export Clean GPX (.gpx)</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportGeoJson}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#D1D5CB] bg-white px-3 py-2 text-[11px] font-bold text-[#1C201C] hover:border-[#2C5601]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>GeoJSON</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyCoordsJson()}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#D1D5CB] bg-white px-3 py-2 text-[11px] font-bold text-[#1C201C] hover:border-[#2C5601]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Coords</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Right Full-Bleed OpenStreetMap Tracing Canvas */}
      <section className="relative flex-1 bg-[#E8EFE4]">
        {/* Map Layer Switcher */}
        <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D1D5CB] bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setBaseStyle("osm")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              baseStyle === "osm"
                ? "bg-[#2C5601] text-white"
                : "text-[#555D56] hover:bg-[#F6F6F3]"
            }`}
          >
            OpenStreetMap
          </button>
          <button
            type="button"
            onClick={() => setBaseStyle("topo")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              baseStyle === "topo"
                ? "bg-[#2C5601] text-white"
                : "text-[#555D56] hover:bg-[#F6F6F3]"
            }`}
          >
            OpenTopoMap
          </button>
          <button
            type="button"
            onClick={() => setShowHikingOverlay((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              showHikingOverlay
                ? "bg-[#D95D39] text-white"
                : "text-[#555D56] hover:bg-[#F6F6F3]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>OSM Hiking Trails</span>
          </button>
        </div>

        <div ref={containerRef} className="h-full w-full" />
      </section>

      <Toast message={toastMessage} />
    </div>
  );
}
