"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Loader2, Lock, X } from "lucide-react";
import type { PublicLodging } from "@/lib/schemas";

interface LocalBookingPaywallModalProps {
  open: boolean;
  onClose: () => void;
  trailSlug: string;
  trailNameEn: string;
  selectedLodging: PublicLodging | null;
}

type PlanId = "trip" | "season";

const PLANS: Record<
  PlanId,
  {
    name: string;
    price: string;
    cadence: string;
    tag: string;
    description: string;
  }
> = {
  trip: {
    name: "Single Trip Pass",
    price: "$19",
    cadence: "one-time per hike",
    tag: "Most Popular",
    description:
      "Full Mandarin booking assistance for guesthouses and trailhead transfers on one corridor.",
  },
  season: {
    name: "All-Access Season Pass",
    price: "$39",
    cadence: "per year",
    tag: "Multi-Route",
    description:
      "Unlimited local booking requests across all 16 western China routes for 12 months.",
  },
};

export function LocalBookingPaywallModal({
  open,
  onClose,
  trailSlug,
  trailNameEn,
  selectedLodging,
}: LocalBookingPaywallModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("trip");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activePlan = PLANS[selectedPlan];

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          trailSlug,
          email: email.trim(),
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Unable to start checkout right now.");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error while connecting to checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unlock Local Booking Support"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181A18]/60 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] text-[#181A18] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD8CD] bg-[#FDFCF9] px-6 py-5">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B84A27]">
              <Lock className="h-3 w-3" />
              <span>GoYonder Plus · Local Booking Support</span>
            </p>
            <h2 className="font-editorial text-2xl leading-tight text-[#181A18]">
              Unlock mountain stay &amp; shuttle booking
            </h2>
            <p className="text-xs text-[#5A5E58]">
              {trailNameEn}
              {selectedLodging ? ` · ${selectedLodging.name_en}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close paywall"
            className="rounded-sm p-1 text-[#5A5E58] transition hover:bg-[#EFECE3] hover:text-[#181A18]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 px-6 py-5">
          {/* What's Included */}
          <ul className="space-y-2.5 text-xs text-[#181A18]">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E4EFE8] text-[#1E3A2F]">
                <Check className="h-2.5 w-2.5" />
              </span>
              <span>
                <strong>Mandarin guesthouse outreach:</strong> we confirm
                availability and arrange pay-at-property room holds along
                remote corridors.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E4EFE8] text-[#1E3A2F]">
                <Check className="h-2.5 w-2.5" />
              </span>
              <span>
                <strong>Licensed trailhead transfers:</strong> vetted local
                drivers and 4WD pickups coordinated through licensed inbound
                partners.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E4EFE8] text-[#1E3A2F]">
                <Check className="h-2.5 w-2.5" />
              </span>
              <span>
                <strong>Pre-departure condition check:</strong> live
                confirmation of shuttle timetables, weather windows, and luggage
                forwarding.
              </span>
            </li>
          </ul>

          {/* Plan Picker */}
          <div className="grid gap-3 sm:grid-cols-2">
            {(["trip", "season"] as const).map((planId) => {
              const plan = PLANS[planId];
              const active = selectedPlan === planId;
              return (
                <button
                  key={planId}
                  type="button"
                  onClick={() => setSelectedPlan(planId)}
                  className={`flex flex-col justify-between rounded-sm border p-3.5 text-left transition ${
                    active
                      ? "border-[#1E3A2F] bg-[#FDFCF9] ring-1 ring-[#1E3A2F]"
                      : "border-[#DDD8CD] bg-[#FDFCF9]/70 hover:border-[#181A18]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B84A27]">
                        {plan.tag}
                      </span>
                      <span
                        className={`h-3.5 w-3.5 rounded-full border ${
                          active
                            ? "border-[#1E3A2F] bg-[#1E3A2F]"
                            : "border-[#C9C3B4]"
                        }`}
                      />
                    </div>
                    <p className="font-editorial mt-1 text-base text-[#181A18]">
                      {plan.name}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#5A5E58]">
                      {plan.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-baseline gap-1.5 border-t border-[#DDD8CD] pt-2.5">
                    <span className="font-mono text-xl font-semibold text-[#181A18]">
                      {plan.price}
                    </span>
                    <span className="font-mono text-[10px] text-[#5A5E58]">
                      {plan.cadence}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Checkout Form */}
          <form onSubmit={handleCheckoutSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="paywall-email"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]"
              >
                Receipt &amp; booking update email
              </label>
              <input
                id="paywall-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3 py-2 text-sm text-[#181A18] placeholder:text-[#848880] focus:border-[#181A18] focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-sm border border-[#E6B3B3] bg-[#FDECEC] px-3 py-2 text-xs font-medium text-[#B82929]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Redirecting to Checkout...</span>
                </>
              ) : (
                <>
                  <span>
                    Continue to Checkout · {activePlan.price}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>

            <p className="text-center font-mono text-[10px] text-[#5A5E58]">
              Trail guides, maps, and GPX downloads remain free for all hikers.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
