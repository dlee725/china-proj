"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Car,
  CheckCircle2,
  Loader2,
  Lock,
  Luggage,
  MapPin,
  Users,
} from "lucide-react";
import type { PublicTrailDetail } from "@/lib/schemas";
import type { TrailTransportOptions } from "@/lib/trail-transport";
import { LocalBookingPaywallModal } from "@/components/v2/LocalBookingPaywallModal";
import { Toast } from "@/components/ui/Toast";

interface TripBookingPlannerClientProps {
  detail: PublicTrailDetail;
  transportOptions: TrailTransportOptions;
  initialLodgingId: string | null;
}

interface BookingResult {
  reference_code: string;
  status: string;
  fulfillment_channel: string;
}

function isPrivateVehicleOption(vehicle: string): boolean {
  const lower = vehicle.trim().toLowerCase();
  if (!lower || lower.startsWith("shared") || lower.startsWith("official")) {
    return false;
  }
  return lower.includes("private");
}

function addDays(dateStr: string, days: number): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

export function TripBookingPlannerClient({
  detail,
  transportOptions,
  initialLodgingId,
}: TripBookingPlannerClientProps) {
  const { trail, lodging } = detail;
  const isDayTrip = trail.max_days <= 1;

  // Pass entitlement state
  const [checkingPass, setCheckingPass] = useState(true);
  const [hasBookingPass, setHasBookingPass] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Core trip dates & party
  const defaultStart = "2027-04-15";
  const defaultEnd = isDayTrip
    ? defaultStart
    : addDays(defaultStart, Math.max(1, trail.min_days - 1));

  const [tripStartDate, setTripStartDate] = useState(defaultStart);
  const [tripEndDate, setTripEndDate] = useState(defaultEnd);
  const [partySize, setPartySize] = useState(2);
  const [fulfillmentChannel, setFulfillmentChannel] = useState<
    "pay_at_property_hold" | "licensed_partner"
  >("pay_at_property_hold");

  // Optional Transport state (toggled ON by default)
  const [includeTransport, setIncludeTransport] = useState(true);
  const [includeInbound, setIncludeInbound] = useState(true);
  const [inboundOrigin, setInboundOrigin] = useState(
    transportOptions.gatewayHubs[0] ?? "",
  );
  const [inboundTime, setInboundTime] = useState("07:30");
  const [includeExit, setIncludeExit] = useState(true);
  const [exitDestination, setExitDestination] = useState(
    transportOptions.gatewayHubs[0] ?? "",
  );
  const [exitTime, setExitTime] = useState("15:30");
  const [vehiclePreference, setVehiclePreference] = useState(
    transportOptions.vehicleOptions[0] ?? "",
  );
  const [luggageForwarding, setLuggageForwarding] = useState(false);

  // Optional Lodging state (ON by default for multi-day; OFF by default for day trips unless a stay was clicked)
  const [includeLodging, setIncludeLodging] = useState(
    lodging.length > 0 && (!isDayTrip || Boolean(initialLodgingId)),
  );
  const [selectedLodgingId, setSelectedLodgingId] = useState<string>(
    initialLodgingId ?? lodging[0]?.id ?? "",
  );
  const [checkInDate, setCheckInDate] = useState(defaultStart);
  const [checkOutDate, setCheckOutDate] = useState(addDays(defaultStart, 1));
  const [roomPreferences, setRoomPreferences] = useState(
    "1 Twin Room with mountain view",
  );

  // Traveler info
  const [fullName, setFullName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [nationality, setNationality] = useState("US");
  const [passportExpiry, setPassportExpiry] = useState("2030-06-30");
  const [contactEmail, setContactEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState<
    "whatsapp" | "wechat" | "telegram"
  >("whatsapp");
  const [notes, setNotes] = useState("");

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  // Verify checkout return or existing pass cookie on mount
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get("checkout");
    const sessionId = params.get("session_id");

    async function syncPass() {
      if (checkoutState === "success" && sessionId) {
        try {
          const verifyUrl = new URL(
            "/api/billing/verify",
            window.location.origin,
          );
          verifyUrl.searchParams.set("session_id", sessionId);
          verifyUrl.searchParams.set("trailSlug", trail.slug);
          const planParam = params.get("planId");
          const emailParam = params.get("email");
          if (planParam) verifyUrl.searchParams.set("planId", planParam);
          if (emailParam) {
            verifyUrl.searchParams.set("email", emailParam);
            if (active) setContactEmail((cur) => cur || emailParam);
          }

          const res = await fetch(verifyUrl.toString());
          const data = (await res.json()) as { unlocked?: boolean };
          if (active && data.unlocked) {
            setHasBookingPass(true);
            showToast("Booking pass unlocked");
          }
        } catch {
          // Allow user to retry from unlock button
        } finally {
          window.history.replaceState({}, "", window.location.pathname);
          if (active) setCheckingPass(false);
        }
        return;
      }

      if (checkoutState === "cancelled") {
        showToast("Checkout cancelled");
        window.history.replaceState({}, "", window.location.pathname);
      }

      try {
        const res = await fetch(
          `/api/billing/status?trailSlug=${encodeURIComponent(trail.slug)}`,
        );
        const data = (await res.json()) as { unlocked?: boolean };
        if (active && data.unlocked) {
          setHasBookingPass(true);
        }
      } catch {
        // Ignore network errors on mount
      } finally {
        if (active) setCheckingPass(false);
      }
    }

    syncPass();
    return () => {
      active = false;
    };
  }, [trail.slug]);

  const selectedLodging = useMemo(
    () => lodging.find((l) => l.id === selectedLodgingId) ?? null,
    [lodging, selectedLodgingId],
  );

  const isPrivateTransport = isPrivateVehicleOption(vehiclePreference);
  const hasValidTransportSelection =
    includeTransport && (includeInbound || includeExit);
  const hasValidLodgingSelection =
    includeLodging && Boolean(selectedLodgingId);
  const canSubmit = hasValidTransportSelection || hasValidLodgingSelection;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    const transportSummaryParts: string[] = [];
    if (hasValidTransportSelection) {
      if (includeInbound) {
        const timePart = isPrivateTransport ? ` ${inboundTime}` : "";
        transportSummaryParts.push(
          `Inbound: ${inboundOrigin} -> ${transportOptions.inboundLabel} (${tripStartDate}${timePart})`,
        );
      }
      if (includeExit) {
        const timePart = isPrivateTransport ? ` ${exitTime}` : "";
        transportSummaryParts.push(
          `Exit: ${transportOptions.exitLabel} -> ${exitDestination} (${tripEndDate}${timePart})`,
        );
      }
      if (vehiclePreference) {
        transportSummaryParts.push(`Vehicle: ${vehiclePreference}`);
      }
      if (luggageForwarding) {
        transportSummaryParts.push("Luggage forwarding requested");
      }
    }
    if (notes.trim()) {
      transportSummaryParts.push(`Notes: ${notes.trim()}`);
    }

    const combinedNotes = transportSummaryParts.join(" | ").slice(0, 500);
    const effectiveCheckIn = hasValidLodgingSelection
      ? checkInDate
      : tripStartDate;
    const effectiveCheckOut = hasValidLodgingSelection
      ? checkOutDate
      : tripEndDate < tripStartDate
        ? tripStartDate
        : tripEndDate;

    try {
      const res = await fetch("/api/concierge/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trail_id: trail.id,
          lodging_id: hasValidLodgingSelection ? selectedLodgingId : null,
          check_in_date: effectiveCheckIn,
          check_out_date: effectiveCheckOut,
          party_size: Number(partySize),
          room_preferences: hasValidLodgingSelection
            ? roomPreferences.trim() || "Standard room"
            : "Transport only (no lodging requested)",
          special_requests: combinedNotes,
          fulfillment_channel: fulfillmentChannel,
          transport_plan: hasValidTransportSelection
            ? {
                include_inbound: includeInbound,
                inbound_origin: inboundOrigin,
                inbound_date: tripStartDate,
                inbound_time: isPrivateTransport ? inboundTime : undefined,
                include_exit: includeExit,
                exit_destination: exitDestination,
                exit_date: tripEndDate,
                exit_time: isPrivateTransport ? exitTime : undefined,
                vehicle_preference: vehiclePreference,
                luggage_forwarding: luggageForwarding,
              }
            : undefined,
          traveler: {
            full_name: fullName.trim(),
            passport_number: passportNumber.trim(),
            nationality: nationality.trim().toUpperCase(),
            passport_expiry: passportExpiry,
            contact_email: contactEmail.trim(),
            phone_number: phoneNumber.trim(),
            preferred_contact_method: preferredContactMethod,
          },
        }),
      });

      const data = (await res.json()) as BookingResult & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to submit your trip schedule.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while submitting your booking request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-24">
      {/* Page Header */}
      <header className="border-b border-[#DDD8CD] bg-[#F5F2EB]">
        <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-8 sm:py-9">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A5E58]"
          >
            <Link href="/" className="hover:text-[#181A18] hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/trails/${trail.slug}`}
              className="hover:text-[#181A18] hover:underline"
            >
              {trail.name_en}
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">Schedule Transport &amp; Lodging</span>
          </nav>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="text-[#B84A27]">Local Booking Planner</span>
                <span className="text-[#DDD8CD]">·</span>
                <span className="text-[#5A5E58]">
                  {isDayTrip
                    ? "Day Trip"
                    : `${trail.min_days}–${trail.max_days} Days`}{" "}
                  · {trail.distance_km} km
                </span>
              </div>
              <h1 className="font-editorial text-3xl leading-tight text-[#181A18] sm:text-4xl">
                Schedule {trail.name_en}
              </h1>
              <p className="font-cjk text-sm text-[#5A5E58]">
                {trail.name_zh} · {trail.region_en}
              </p>
            </div>

            <Link
              href={`/trails/${trail.slug}`}
              className="inline-flex items-center gap-1.5 self-start rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3.5 py-2 font-mono text-xs text-[#181A18] transition hover:border-[#181A18] sm:self-auto"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Trail Guide</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-8">
        {checkingPass ? (
          <div className="flex items-center justify-center gap-2 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-14 font-mono text-xs text-[#5A5E58]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1E3A2F]" />
            <span>Checking booking pass...</span>
          </div>
        ) : !hasBookingPass ? (
          <div className="mx-auto max-w-xl rounded-sm border border-[#181A18] bg-[#FDFCF9] p-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-[#FDF2EE] text-[#B84A27]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="font-editorial mt-4 text-2xl text-[#181A18]">
              Unlock Local Booking Support
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A5E58]">
              Activate a Single Trip Pass or Season Pass to schedule trailhead
              transfers, luggage forwarding, and mountain stays for{" "}
              <strong className="text-[#181A18]">{trail.name_en}</strong>.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPaywallOpen(true)}
                className="inline-flex items-center gap-2 rounded-sm bg-[#1E3A2F] px-5 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
              >
                <span>Unlock Planner</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href={`/trails/${trail.slug}`}
                className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-4 py-2.5 font-mono text-xs text-[#181A18] hover:border-[#181A18]"
              >
                Return to Guide
              </Link>
            </div>
          </div>
        ) : result ? (
          <div className="mx-auto max-w-2xl space-y-5 rounded-sm border border-[#1E3A2F]/30 bg-[#FDFCF9] p-8">
            <div className="inline-flex items-center gap-1.5 rounded-sm bg-[#E4EFE8] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A2F]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Trip Request Received</span>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5A5E58]">
                Booking Reference
              </p>
              <h2 className="font-editorial mt-1 text-3xl text-[#181A18]">
                <span className="font-mono text-[#1E3A2F]">
                  {result.reference_code}
                </span>
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#5A5E58]">
              Our local team will confirm availability in Mandarin and coordinate
              your{" "}
              <strong className="text-[#181A18]">
                {result.fulfillment_channel === "pay_at_property_hold"
                  ? "pay-at-property room hold"
                  : "licensed local partner arrangement"}
              </strong>{" "}
              for <strong className="text-[#181A18]">{trail.name_en}</strong>.
            </p>

            <div className="space-y-2 rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] p-4 text-xs text-[#181A18]">
              <div className="flex justify-between gap-4">
                <span className="font-mono text-[#5A5E58]">Transport</span>
                <span className="text-right font-medium">
                  {hasValidTransportSelection
                    ? `${includeInbound ? "Inbound" : ""}${includeInbound && includeExit ? " + " : ""}${includeExit ? "Exit" : ""} · ${vehiclePreference}`
                    : "Skipped"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-mono text-[#5A5E58]">Lodging</span>
                <span className="text-right font-medium">
                  {hasValidLodgingSelection && selectedLodging
                    ? `${selectedLodging.name_en} (${checkInDate} → ${checkOutDate})`
                    : "Skipped"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-mono text-[#5A5E58]">Contact</span>
                <span className="text-right font-medium capitalize">
                  {preferredContactMethod === "wechat"
                    ? "WeChat"
                    : preferredContactMethod === "whatsapp"
                      ? "WhatsApp"
                      : "Telegram"}{" "}
                  · {phoneNumber}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/trails/${trail.slug}`}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#1E3A2F] px-5 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
              >
                <span>Back to Trail Guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/trails"
                className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-4 py-2.5 font-mono text-xs text-[#181A18] hover:border-[#181A18]"
              >
                Explore Atlas Map
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid gap-8 lg:grid-cols-12"
          >
            {/* Left 8 Columns: Scheduling Form */}
            <div className="space-y-6 lg:col-span-8">
              {/* 1. Trip Dates & Party */}
              <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#DDD8CD] pb-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                      Step 01
                    </p>
                    <h2 className="font-editorial mt-0.5 text-2xl text-[#181A18]">
                      Hike dates &amp; group size
                    </h2>
                  </div>
                  <Users className="h-5 w-5 text-[#5A5E58]" />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="trip-start"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]"
                    >
                      Hike Start Date
                    </label>
                    <input
                      id="trip-start"
                      type="date"
                      required
                      value={tripStartDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setTripStartDate(next);
                        if (isDayTrip) {
                          setTripEndDate(next);
                        } else if (tripEndDate < next) {
                          setTripEndDate(addDays(next, 1));
                        }
                        setCheckInDate(next);
                        if (checkOutDate <= next) {
                          setCheckOutDate(addDays(next, 1));
                        }
                      }}
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trip-end"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]"
                    >
                      Hike End Date
                    </label>
                    <input
                      id="trip-end"
                      type="date"
                      required
                      min={tripStartDate}
                      value={tripEndDate}
                      onChange={(e) => setTripEndDate(e.target.value)}
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="party-size"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]"
                    >
                      Hikers
                    </label>
                    <input
                      id="party-size"
                      type="number"
                      min={1}
                      max={20}
                      required
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* 2. Optional Transportation Scheduling */}
              <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDD8CD] pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                      Step 02 · Optional
                    </p>
                    <h2 className="font-editorial mt-0.5 flex items-center gap-2 text-2xl text-[#181A18]">
                      <Car className="h-5 w-5 text-[#1E3A2F]" />
                      <span>Trailhead transportation</span>
                    </h2>
                    <p className="mt-1 text-xs text-[#5A5E58]">
                      Schedule inbound drop-off, exit pickup, or luggage
                      forwarding—or toggle off if arranging your own transport.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeTransport}
                    onClick={() => setIncludeTransport((v) => !v)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-sm border px-3 py-1.5 font-mono text-xs font-medium transition ${
                      includeTransport
                        ? "border-[#1E3A2F] bg-[#1E3A2F] text-[#F5F2EB]"
                        : "border-[#DDD8CD] bg-[#F5F2EB] text-[#5A5E58] hover:border-[#181A18]"
                    }`}
                  >
                    <span>{includeTransport ? "Included" : "Skipped"}</span>
                  </button>
                </div>

                {includeTransport && (
                  <div className="mt-5 space-y-5">
                    {/* Inbound Leg */}
                    <div className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB]/60 p-4">
                      <label className="flex cursor-pointer items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#181A18]">
                          Inbound transfer to trailhead
                        </span>
                        <input
                          type="checkbox"
                          checked={includeInbound}
                          onChange={(e) => setIncludeInbound(e.target.checked)}
                          className="h-4 w-4 accent-[#1E3A2F]"
                        />
                      </label>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#5A5E58]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#B84A27]" />
                        <span>Drop-off: {transportOptions.inboundLabel}</span>
                      </p>

                      {includeInbound && (
                        <div
                          className={`mt-3 grid gap-3 ${
                            isPrivateTransport ? "sm:grid-cols-2" : ""
                          }`}
                        >
                          <div>
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                              Pickup Hub
                            </label>
                            <select
                              value={inboundOrigin}
                              onChange={(e) => setInboundOrigin(e.target.value)}
                              className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3 py-2 text-xs text-[#181A18] focus:border-[#181A18] focus:outline-none"
                            >
                              {transportOptions.gatewayHubs.map((hub) => (
                                <option key={hub} value={hub}>
                                  {hub}
                                </option>
                              ))}
                            </select>
                          </div>
                          {isPrivateTransport && (
                            <div>
                              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                                Preferred Departure Time
                              </label>
                              <input
                                type="time"
                                value={inboundTime}
                                onChange={(e) => setInboundTime(e.target.value)}
                                className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Exit / Return Leg */}
                    <div className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB]/60 p-4">
                      <label className="flex cursor-pointer items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#181A18]">
                          Return pickup from trail exit
                        </span>
                        <input
                          type="checkbox"
                          checked={includeExit}
                          onChange={(e) => setIncludeExit(e.target.checked)}
                          className="h-4 w-4 accent-[#1E3A2F]"
                        />
                      </label>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#5A5E58]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#B84A27]" />
                        <span>Pickup: {transportOptions.exitLabel}</span>
                      </p>

                      {includeExit && (
                        <div
                          className={`mt-3 grid gap-3 ${
                            isPrivateTransport ? "sm:grid-cols-2" : ""
                          }`}
                        >
                          <div>
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                              Drop-Off Destination
                            </label>
                            <select
                              value={exitDestination}
                              onChange={(e) =>
                                setExitDestination(e.target.value)
                              }
                              className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3 py-2 text-xs text-[#181A18] focus:border-[#181A18] focus:outline-none"
                            >
                              {transportOptions.gatewayHubs.map((hub) => (
                                <option key={hub} value={hub}>
                                  {hub}
                                </option>
                              ))}
                            </select>
                          </div>
                          {isPrivateTransport && (
                            <div>
                              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                                Estimated Pickup Time
                              </label>
                              <input
                                type="time"
                                value={exitTime}
                                onChange={(e) => setExitTime(e.target.value)}
                                className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Vehicle & Luggage */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                          Vehicle Preference
                        </label>
                        <select
                          value={vehiclePreference}
                          onChange={(e) => setVehiclePreference(e.target.value)}
                          className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                        >
                          {transportOptions.vehicleOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col justify-center rounded-sm border border-[#DDD8CD] bg-[#F5F2EB]/60 px-3.5 py-2.5">
                        {transportOptions.supportsLuggageForwarding ? (
                          <label className="flex cursor-pointer items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={luggageForwarding}
                              onChange={(e) =>
                                setLuggageForwarding(e.target.checked)
                              }
                              className="mt-0.5 h-4 w-4 accent-[#1E3A2F]"
                            />
                            <span className="text-xs text-[#181A18]">
                              <strong className="inline-flex items-center gap-1">
                                <Luggage className="h-3.5 w-3.5 text-[#1E3A2F]" />
                                Add luggage forwarding
                              </strong>
                              <span className="mt-0.5 block text-[11px] text-[#5A5E58]">
                                {transportOptions.luggageNote}
                              </span>
                            </span>
                          </label>
                        ) : (
                          <p className="text-[11px] leading-snug text-[#5A5E58]">
                            {transportOptions.luggageNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* 3. Optional Lodging Scheduling */}
              <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDD8CD] pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                      Step 03 · Optional
                      {isDayTrip ? " · Off by default for day trips" : ""}
                    </p>
                    <h2 className="font-editorial mt-0.5 flex items-center gap-2 text-2xl text-[#181A18]">
                      <BedDouble className="h-5 w-5 text-[#1E3A2F]" />
                      <span>Mountain stay &amp; lodging</span>
                    </h2>
                    <p className="mt-1 text-xs text-[#5A5E58]">
                      {isDayTrip
                        ? "This route is a single-day hike. Toggle on only if you also want a basecamp stay arranged."
                        : "Select a corridor guesthouse or basecamp hotel for a room hold—or toggle off if you already booked."}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeLodging}
                    disabled={lodging.length === 0}
                    onClick={() => setIncludeLodging((v) => !v)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-sm border px-3 py-1.5 font-mono text-xs font-medium transition disabled:opacity-50 ${
                      includeLodging
                        ? "border-[#1E3A2F] bg-[#1E3A2F] text-[#F5F2EB]"
                        : "border-[#DDD8CD] bg-[#F5F2EB] text-[#5A5E58] hover:border-[#181A18]"
                    }`}
                  >
                    <span>{includeLodging ? "Included" : "Skipped"}</span>
                  </button>
                </div>

                {includeLodging && lodging.length > 0 && (
                  <div className="mt-5 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {lodging.map((stay) => {
                        const active = stay.id === selectedLodgingId;
                        return (
                          <button
                            key={stay.id}
                            type="button"
                            onClick={() => setSelectedLodgingId(stay.id)}
                            className={`rounded-sm border p-3.5 text-left transition ${
                              active
                                ? "border-[#1E3A2F] bg-[#E4EFE8]/40 ring-1 ring-[#1E3A2F]"
                                : "border-[#DDD8CD] bg-[#F5F2EB]/60 hover:border-[#181A18]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5A5E58]">
                              <span>{stay.price_tier}</span>
                              <span
                                className={`h-3 w-3 rounded-full border ${
                                  active
                                    ? "border-[#1E3A2F] bg-[#1E3A2F]"
                                    : "border-[#C9C3B4]"
                                }`}
                              />
                            </div>
                            <p className="mt-1 text-sm font-bold text-[#181A18]">
                              {stay.name_en}
                            </p>
                            <p className="font-cjk text-xs text-[#5A5E58]">
                              {stay.name_zh}
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-[#5A5E58]">
                              {stay.notes_en}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                          Check-In Date
                        </label>
                        <input
                          type="date"
                          required={includeLodging}
                          value={checkInDate}
                          onChange={(e) => setCheckInDate(e.target.value)}
                          className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                          Check-Out Date
                        </label>
                        <input
                          type="date"
                          required={includeLodging}
                          min={checkInDate}
                          value={checkOutDate}
                          onChange={(e) => setCheckOutDate(e.target.value)}
                          className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                        Room Preferences
                      </label>
                      <input
                        type="text"
                        required={includeLodging}
                        value={roomPreferences}
                        onChange={(e) => setRoomPreferences(e.target.value)}
                        placeholder="e.g. 1 Twin Room, quiet floor, early breakfast"
                        className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* 4. Traveler Details */}
              <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
                <div className="mb-4 border-b border-[#DDD8CD] pb-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                    Step 04
                  </p>
                  <h2 className="font-editorial mt-0.5 text-2xl text-[#181A18]">
                    Lead traveler details
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Full Name (as on passport)
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Passport Number
                    </label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value)}
                      placeholder="E12345678"
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                        Nationality (ISO)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={nationality}
                        onChange={(e) =>
                          setNationality(e.target.value.toUpperCase())
                        }
                        placeholder="US"
                        className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-sm uppercase text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                        Passport Expiry
                      </label>
                      <input
                        type="date"
                        required
                        value={passportExpiry}
                        onChange={(e) => setPassportExpiry(e.target.value)}
                        className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-xs text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="traveler-phone"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]"
                    >
                      Phone Number / Handle
                    </label>
                    <input
                      id="traveler-phone"
                      type="tel"
                      required
                      minLength={5}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 415 555 0199"
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 font-mono text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Preferred Contact Method
                    </span>
                    <div className="mt-1 grid grid-cols-3 gap-2">
                      {(
                        [
                          ["whatsapp", "WhatsApp"],
                          ["wechat", "WeChat"],
                          ["telegram", "Telegram"],
                        ] as const
                      ).map(([method, label]) => {
                        const active = preferredContactMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPreferredContactMethod(method)}
                            className={`rounded-sm border px-2.5 py-2 font-mono text-xs font-medium transition ${
                              active
                                ? "border-[#1E3A2F] bg-[#1E3A2F] text-[#F5F2EB]"
                                : "border-[#DDD8CD] bg-[#F5F2EB] text-[#5A5E58] hover:border-[#181A18] hover:text-[#181A18]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Flight/train arrival time, dietary notes, or special pickup requests..."
                    className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3 py-2 text-sm text-[#181A18] focus:border-[#181A18] focus:bg-[#FDFCF9] focus:outline-none"
                  />
                </div>
              </section>
            </div>

            {/* Right 4 Columns: Sticky Trip Summary & Submit */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-4 rounded-sm border border-[#181A18] bg-[#FDFCF9] p-5">
                <div className="border-b border-[#DDD8CD] pb-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1E3A2F]">
                    Pass Active · Trip Summary
                  </p>
                  <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                    {trail.name_en}
                  </h2>
                </div>

                <dl className="space-y-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="font-mono text-[#5A5E58]">Dates</dt>
                    <dd className="font-mono font-medium text-[#181A18]">
                      {tripStartDate}
                      {tripEndDate !== tripStartDate ? ` → ${tripEndDate}` : ""}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-mono text-[#5A5E58]">Group</dt>
                    <dd className="font-mono font-medium text-[#181A18]">
                      {partySize} {partySize === 1 ? "hiker" : "hikers"}
                    </dd>
                  </div>

                  <div className="border-t border-[#DDD8CD] pt-3">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Transport
                    </dt>
                    <dd className="mt-1 text-[#181A18]">
                      {hasValidTransportSelection ? (
                        <ul className="space-y-1">
                          {includeInbound && (
                            <li>
                              Inbound: {inboundOrigin}
                              {isPrivateTransport ? ` (${inboundTime})` : ""}
                            </li>
                          )}
                          {includeExit && (
                            <li>
                              Exit: → {exitDestination}
                              {isPrivateTransport ? ` (${exitTime})` : ""}
                            </li>
                          )}
                          <li className="text-[11px] text-[#5A5E58]">
                            {vehiclePreference}
                            {luggageForwarding ? " · + Luggage forwarding" : ""}
                          </li>
                        </ul>
                      ) : (
                        <span className="text-[#848880]">Skipped</span>
                      )}
                    </dd>
                  </div>

                  <div className="border-t border-[#DDD8CD] pt-3">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Lodging
                    </dt>
                    <dd className="mt-1 text-[#181A18]">
                      {hasValidLodgingSelection && selectedLodging ? (
                        <div>
                          <p className="font-medium">
                            {selectedLodging.name_en}
                          </p>
                          <p className="font-mono text-[11px] text-[#5A5E58]">
                            {checkInDate} → {checkOutDate}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[#848880]">
                          Skipped{isDayTrip ? " (Day trip)" : ""}
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="border-t border-[#DDD8CD] pt-3">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                      Arrangement Mode
                    </label>
                    <select
                      value={fulfillmentChannel}
                      onChange={(e) =>
                        setFulfillmentChannel(
                          e.target.value as
                            | "pay_at_property_hold"
                            | "licensed_partner",
                        )
                      }
                      className="mt-1 w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-1.5 text-xs text-[#181A18] focus:border-[#181A18] focus:outline-none"
                    >
                      <option value="pay_at_property_hold">
                        Pay-at-Property Hold
                      </option>
                      <option value="licensed_partner">
                        Licensed Local Partner
                      </option>
                    </select>
                  </div>
                </dl>

                {!canSubmit && (
                  <p className="rounded-sm border border-[#E6B3B3] bg-[#FDECEC] px-3 py-2 text-xs text-[#B82929]">
                    Enable at least one option (Transport or Lodging) to submit.
                  </p>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-sm border border-[#E6B3B3] bg-[#FDECEC] px-3 py-2 text-xs text-[#B82929]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit || submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820] disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Booking Request</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>

      <LocalBookingPaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        trailSlug={trail.slug}
        trailNameEn={trail.name_en}
        selectedLodging={selectedLodging}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
