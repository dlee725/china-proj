"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Lock, ShieldCheck, X } from "lucide-react";
import type { PublicLodging } from "@/lib/schemas";

interface ConciergeBookingDrawerProps {
  open: boolean;
  onClose: () => void;
  trailId: string;
  trailNameEn: string;
  lodgingOptions: PublicLodging[];
  preselectedLodgingId: string | null;
}

interface BookingResult {
  reference_code: string;
  status: string;
  fulfillment_channel: string;
  vault_purge_after: string;
}

export function ConciergeBookingDrawer({
  open,
  onClose,
  trailId,
  trailNameEn,
  lodgingOptions,
  preselectedLodgingId,
}: ConciergeBookingDrawerProps) {
  const [lodgingId, setLodgingId] = useState<string>(
    preselectedLodgingId ?? lodgingOptions[0]?.id ?? "",
  );
  const [checkInDate, setCheckInDate] = useState("2027-04-15");
  const [checkOutDate, setCheckOutDate] = useState("2027-04-16");
  const [partySize, setPartySize] = useState(2);
  const [roomPreferences, setRoomPreferences] = useState(
    "1 Twin Room with mountain view",
  );
  const [specialRequests, setSpecialRequests] = useState("");
  const [fulfillmentChannel, setFulfillmentChannel] = useState<
    "pay_at_property_hold" | "licensed_partner"
  >("pay_at_property_hold");
  const [fullName, setFullName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [nationality, setNationality] = useState("US");
  const [passportExpiry, setPassportExpiry] = useState("2030-06-30");
  const [contactEmail, setContactEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);

  useEffect(() => {
    if (open) {
      setLodgingId(preselectedLodgingId ?? lodgingOptions[0]?.id ?? "");
      setError(null);
    }
  }, [open, preselectedLodgingId, lodgingOptions]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/concierge/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trail_id: trailId,
          lodging_id: lodgingId || null,
          check_in_date: checkInDate,
          check_out_date: checkOutDate,
          party_size: Number(partySize),
          room_preferences: roomPreferences,
          special_requests: specialRequests,
          fulfillment_channel: fulfillmentChannel,
          traveler: {
            full_name: fullName,
            passport_number: passportNumber,
            nationality: nationality.toUpperCase(),
            passport_expiry: passportExpiry,
            contact_email: contactEmail,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit booking request.");
        return;
      }
      setResult(data as BookingResult);
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C201C]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Request Concierge Booking"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[#E2E4DD] bg-[#F6F6F3] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E4DD] bg-white px-6 py-4">
          <div>
            <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#2C5601]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Private Concierge Desk
            </p>
            <h2 className="text-lg font-extrabold text-[#1C201C]">
              Request Concierge Booking
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking drawer"
            className="rounded-full p-1.5 text-[#555D56] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {result ? (
            <div className="space-y-4 rounded-2xl border border-[#2C5601]/20 bg-white p-6 shadow-xs">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F2DF] px-3 py-1 text-xs font-bold text-[#2C5601]">
                <CheckCircle2 className="h-4 w-4 text-[#2C5601]" />
                Request Logged &amp; Passport Encrypted
              </div>
              <h3 className="text-xl font-extrabold text-[#1C201C]">
                Reference:{" "}
                <span className="font-mono text-[#2C5601]">
                  {result.reference_code}
                </span>
              </h3>
              <p className="text-sm leading-relaxed text-[#555D56]">
                Our concierge operator will verify foreign-passport registration
                in Mandarin and arrange your{" "}
                <strong className="text-[#1C201C]">
                  {result.fulfillment_channel === "pay_at_property_hold"
                    ? "pay-at-property room hold"
                    : "licensed inbound partner booking"}
                </strong>
                .
              </p>
              <p className="rounded-xl bg-[#F6F6F3] p-3 text-xs text-[#555D56] ring-1 ring-[#E2E4DD]">
                <Lock className="mr-1 inline h-3.5 w-3.5 text-[#2C5601]" />
                Encrypted passport PII is scheduled for automatic purge on{" "}
                <strong className="font-mono text-[#1C201C]">
                  {result.vault_purge_after.slice(0, 10)}
                </strong>{" "}
                (14 days post-trip).
              </p>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  onClose();
                }}
                className="w-full rounded-full bg-[#2C5601] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#214201]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-2xl border border-[#E2E4DD] bg-white p-3.5 text-xs leading-relaxed text-[#555D56]">
                <strong className="text-[#1C201C]">
                  Compliance &amp; Privacy:
                </strong>{" "}
                Fulfillment routes strictly via a{" "}
                <strong className="text-[#2C5601]">pay-at-property hold</strong>{" "}
                or{" "}
                <strong className="text-[#2C5601]">
                  licensed inbound partner
                </strong>
                . Passport data is AES-256-GCM encrypted and auto-purged 14 days
                post-trip.
              </div>

              <div className="space-y-3 rounded-2xl border border-[#E2E4DD] bg-white p-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[#555D56]">
                    Trail
                  </label>
                  <p className="mt-0.5 text-sm font-bold text-[#1C201C]">
                    {trailNameEn}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C201C]">
                    Preferred Foreigner-Verified Lodging
                  </label>
                  <select
                    value={lodgingId}
                    onChange={(e) => setLodgingId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                  >
                    {lodgingOptions.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name_en} ({l.name_zh})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Check-In
                    </label>
                    <input
                      type="date"
                      required
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Check-Out
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Party Size
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      required
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Fulfillment Mode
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
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-xs font-semibold text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    >
                      <option value="pay_at_property_hold">
                        Pay-at-Property Hold
                      </option>
                      <option value="licensed_partner">
                        Licensed Inbound Partner
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C201C]">
                    Room Preferences
                  </label>
                  <input
                    type="text"
                    required
                    value={roomPreferences}
                    onChange={(e) => setRoomPreferences(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C201C]">
                    Special Requests / Allergies (Optional)
                  </label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g., Late arrival ~18:30, peanut allergy"
                    className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#E2E4DD] bg-white p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2C5601]">
                  <Lock className="h-3.5 w-3.5" />
                  Encrypted Traveler Vault (Police Registration)
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Full Name (As on Passport)
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="JANE DOE"
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Passport Number
                    </label>
                    <input
                      type="text"
                      required
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value)}
                      placeholder="A12345678"
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Nationality (ISO-2)
                    </label>
                    <input
                      type="text"
                      maxLength={2}
                      required
                      value={nationality}
                      onChange={(e) =>
                        setNationality(e.target.value.toUpperCase())
                      }
                      placeholder="US"
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-sm uppercase text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Passport Expiry
                    </label>
                    <input
                      type="date"
                      required
                      value={passportExpiry}
                      onChange={(e) => setPassportExpiry(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C201C]">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="hiker@example.com"
                      className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-[#B82929]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#2C5601] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#214201] disabled:opacity-50"
              >
                {submitting
                  ? "Encrypting & Submitting..."
                  : "Submit Concierge Request"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
