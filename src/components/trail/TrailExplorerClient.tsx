"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  MapPin,
  Mountain,
  Route,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { PublicTrailDetail } from "@/lib/schemas";
import { getTrailPhotos } from "@/lib/trail-photos";
import { TrailPhotoGallery } from "./TrailPhotoGallery";
import { ConciergeBookingDrawer } from "./ConciergeBookingDrawer";

interface TrailExplorerClientProps {
  detail: PublicTrailDetail;
}

export function TrailExplorerClient({ detail }: TrailExplorerClientProps) {
  const { trail, stages, lodging, permits_and_alerts } = detail;
  const photos = getTrailPhotos(trail.slug);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedLodgingId, setSelectedLodgingId] = useState<string | null>(
    lodging[0]?.id ?? null,
  );

  const openConciergeFor = (lodgingId: string | null) => {
    setSelectedLodgingId(lodgingId);
    setDrawerOpen(true);
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-24 sm:px-6">
      <Link
        href="/trails"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] transition hover:text-[#1B4332]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to All Trails
      </Link>

      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332] ring-1 ring-[#1B4332]/15">
            <CheckCircle2 className="h-3 w-3 text-emerald-700" />
            Passport-Ready · Verified Open
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1C1917]">
            {trail.name_en}
          </h1>
          <p className="font-cjk flex items-center gap-1.5 text-sm font-medium text-[#57534E]">
            <span>{trail.name_zh}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5 text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#D95D39]" />
              {trail.province_en} ({trail.province_zh})
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => openConciergeFor(lodging[0]?.id ?? null)}
          className="shrink-0 rounded-xl bg-[#D95D39] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#C14B29]"
        >
          Request Concierge Booking
        </button>
      </header>

      {/* Photo Gallery */}
      <TrailPhotoGallery photos={photos} />

      {/* Overview & Key Stats */}
      <section className="space-y-4">
        <p className="text-sm leading-relaxed text-[#57534E]">
          {trail.summary_en}
        </p>

        <div className="grid grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="rounded-xl border border-[#E5E2DC] bg-white px-4 py-3">
            <div className="flex items-center gap-1 font-sans text-[11px] font-semibold uppercase text-[#57534E]">
              <Route className="h-3.5 w-3.5 text-[#1B4332]" />
              Distance
            </div>
            <div className="mt-1 text-base font-bold text-[#1C1917]">
              {trail.distance_km} km
            </div>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white px-4 py-3">
            <div className="flex items-center gap-1 font-sans text-[11px] font-semibold uppercase text-[#57534E]">
              <TrendingUp className="h-3.5 w-3.5 text-[#D95D39]" />
              Elev Gain
            </div>
            <div className="mt-1 text-base font-bold text-[#1C1917]">
              +{trail.elevation_gain_m} m
            </div>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white px-4 py-3">
            <div className="flex items-center gap-1 font-sans text-[11px] font-semibold uppercase text-[#57534E]">
              <Mountain className="h-3.5 w-3.5 text-[#1B4332]" />
              Max Alt
            </div>
            <div className="mt-1 text-base font-bold text-[#1C1917]">
              {trail.max_elevation_m} m
            </div>
          </div>
        </div>
      </section>

      {/* Blocking & Active Alerts */}
      <section aria-label="Permits and safety alerts" className="space-y-2.5">
        {permits_and_alerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-2xl border p-4 ${
              alert.is_blocking
                ? "border-red-300 bg-red-50/90 text-red-950"
                : "border-amber-200 bg-amber-50/80 text-amber-950"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide">
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                {alert.is_blocking
                  ? "Blocking Closure Notice"
                  : alert.category.replace("_", " ")}
              </span>
              <span className="font-mono font-normal opacity-75">
                Verified {alert.last_verified_at.slice(0, 10)}
              </span>
            </div>
            <h2 className="mt-1 text-sm font-bold">
              {alert.title_en} ·{" "}
              <span className="font-cjk font-medium">{alert.title_zh}</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed opacity-90">
              {alert.body_en}
            </p>
          </div>
        ))}
      </section>

      {/* Stage-by-Stage Guide */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C1917]">
          Stage-by-Stage Guide
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {stages.map((stage) => (
            <article
              key={stage.id}
              className="rounded-2xl border border-[#E5E2DC] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-bold uppercase text-[#D95D39]">
                  Stage {stage.stage_number} · {stage.estimated_hours}h
                </span>
                <span className="font-mono text-[#1B4332]">
                  {stage.distance_km} km · +{stage.elevation_gain_m}m / -
                  {stage.elevation_loss_m}m
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-[#1C1917]">
                {stage.name_en}
              </h3>
              <p className="font-cjk text-xs text-[#57534E]">{stage.name_zh}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                {stage.description_en}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Foreigner Lodging */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C1917]">
            Verified Foreigner Lodging
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Concierge Hold Only
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {lodging.map((lodge) => (
            <article
              key={lodge.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E2DC] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#1C1917]">
                      {lodge.name_en}
                    </h3>
                    <p className="font-cjk text-xs text-[#57534E]">
                      {lodge.name_zh}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#1B4332]">
                    <BedDouble className="h-3 w-3" />
                    Passport OK
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#57534E]">
                  {lodge.notes_en}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openConciergeFor(lodge.id)}
                className="mt-4 w-full rounded-xl border border-[#1B4332] px-3 py-2 text-xs font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
              >
                Request Concierge Hold at {lodge.name_en}
              </button>
            </article>
          ))}
        </div>
      </section>

      <ConciergeBookingDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        trailId={trail.id}
        trailNameEn={trail.name_en}
        lodgingOptions={lodging}
        preselectedLodgingId={selectedLodgingId}
      />
    </main>
  );
}
