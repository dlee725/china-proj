"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { Poi, Stage, Trail } from "@/lib/schemas";
import { buildGpxXml } from "@/lib/geo/trail-utils";
import { Toast } from "@/components/ui/Toast";

interface GpxDownloadButtonProps {
  trail: Trail;
  stages: Stage[];
  pois: Poi[];
}

export function GpxDownloadButton({
  trail,
  stages,
  pois,
}: GpxDownloadButtonProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleDownload = () => {
    try {
      const sortedStages = [...stages].sort(
        (a, b) => a.stage_number - b.stage_number,
      );
      const xml = buildGpxXml(trail, sortedStages, pois);
      const blob = new Blob([xml], { type: "application/gpx+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${trail.slug}.gpx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setToastMessage(`Downloaded ${trail.slug}.gpx`);
      setTimeout(() => setToastMessage(null), 2400);
    } catch {
      setToastMessage("GPX download currently unavailable");
      setTimeout(() => setToastMessage(null), 2400);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleDownload}
        className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1E3A2F] px-5 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
      >
        <Download className="h-4 w-4" />
        <span>Download Route GPX ({trail.distance_km} km)</span>
      </button>
      <Toast message={toastMessage} />
    </>
  );
}
