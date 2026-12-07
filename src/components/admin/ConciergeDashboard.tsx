"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  Inbox,
  Lock,
  LogOut,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AdminBookingRequestView,
  BookingRequestStatus,
  PrivateVendor,
  VendorOutreachLog,
} from "@/lib/schemas";
import { Toast } from "@/components/ui/Toast";

interface ConciergeDashboardProps {
  initiallyAuthenticated: boolean;
  isDevMode: boolean;
}

type StatusTab = "all" | "new" | "vendor_pinged" | "confirmed" | "completed";

function matchesTab(status: BookingRequestStatus, tab: StatusTab): boolean {
  if (tab === "all") return true;
  if (tab === "new") return status === "new";
  if (tab === "vendor_pinged") {
    return (
      status === "drafting_outreach" ||
      status === "awaiting_vendor" ||
      status === "held_pending_payment"
    );
  }
  if (tab === "confirmed") return status === "confirmed";
  return status === "completed";
}

function statusPillClasses(status: BookingRequestStatus): string {
  switch (status) {
    case "new":
      return "bg-amber-100 text-amber-950 ring-1 ring-amber-300";
    case "drafting_outreach":
    case "awaiting_vendor":
    case "held_pending_payment":
      return "bg-[#E5F0FA] text-[#1D6FA5] ring-1 ring-[#1D6FA5]/25";
    case "confirmed":
    case "completed":
      return "bg-[#E9F2DF] text-[#2C5601] ring-1 ring-[#2C5601]/25";
    default:
      return "bg-[#EFEFE9] text-[#555D56] ring-1 ring-[#D1D5CB]";
  }
}

export function ConciergeDashboard({
  initiallyAuthenticated,
  isDevMode,
}: ConciergeDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [tokenInput, setTokenInput] = useState(
    isDevMode ? "dev-concierge-admin-2026" : "",
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const [vendors, setVendors] = useState<PrivateVendor[]>([]);
  const [requests, setRequests] = useState<AdminBookingRequestView[]>([]);
  const [logs, setLogs] = useState<VendorOutreachLog[]>([]);

  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [drawerRequestId, setDrawerRequestId] = useState<string | null>(null);
  const [selectedVendorId, setSelectedVendorId] = useState<string>("");

  const [generatedDraft, setGeneratedDraft] = useState<{
    draft_zh: string;
    draft_en: string;
  } | null>(null);

  const [rawReplyZh, setRawReplyZh] = useState(
    "有房，观景标间240元一晚，支持外宾护照登记，已帮您预留到晚上8点，到店付款即可。",
  );
  const [parseFeedback, setParseFeedback] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add vendor quick form
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [newVendorNameEn, setNewVendorNameEn] = useState("");
  const [newVendorNameZh, setNewVendorNameZh] = useState("");
  const [newContactPerson, setNewContactPerson] = useState("");
  const [newWechatId, setNewWechatId] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newNetRate, setNewNetRate] = useState("260");
  const [newMode, setNewMode] = useState<
    "pay_at_property_hold" | "licensed_partner"
  >("pay_at_property_hold");
  const [newPartnerRef, setNewPartnerRef] = useState("");

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2200);
  }, []);

  const loadData = useCallback(async () => {
    const [vRes, rRes] = await Promise.all([
      fetch("/api/admin/vendors"),
      fetch("/api/admin/requests"),
    ]);
    if (vRes.status === 401 || rRes.status === 401) {
      setAuthenticated(false);
      return;
    }
    const vData = await vRes.json();
    const rData = await rRes.json();
    const nextVendors: PrivateVendor[] = vData.vendors ?? [];
    const nextRequests: AdminBookingRequestView[] = rData.requests ?? [];
    setVendors(nextVendors);
    setRequests(nextRequests);
    setLogs(rData.outreach_logs ?? []);
    setSelectedVendorId((prev) => prev || nextVendors[0]?.id || "");
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadData();
    }
  }, [authenticated, loadData]);

  const filteredRequests = useMemo(
    () => requests.filter((r) => matchesTab(r.status, activeTab)),
    [activeTab, requests],
  );

  const activeRequest = useMemo(
    () => requests.find((r) => r.id === drawerRequestId) ?? null,
    [drawerRequestId, requests],
  );

  const activeRequestLogs = useMemo(
    () => logs.filter((l) => l.booking_request_id === drawerRequestId),
    [drawerRequestId, logs],
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokenInput }),
    });
    if (!res.ok) {
      setAuthError("Invalid admin access token.");
      return;
    }
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const openRequestDrawer = (req: AdminBookingRequestView) => {
    setDrawerRequestId(req.id);
    if (req.private_vendor_id) setSelectedVendorId(req.private_vendor_id);
    setGeneratedDraft(null);
    setParseFeedback(null);
  };

  const handleStatusChange = async (
    id: string,
    status: BookingRequestStatus,
  ) => {
    const res = await fetch("/api/admin/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Status updated → ${status}`);
      await loadData();
    }
  };

  const handleGenerateDraft = async () => {
    if (!drawerRequestId || !selectedVendorId) return;
    const res = await fetch("/api/admin/outreach/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_request_id: drawerRequestId,
        private_vendor_id: selectedVendorId,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGeneratedDraft({
        draft_zh: data.log.draft_zh,
        draft_en: data.log.draft_en,
      });
      await loadData();
    }
  };

  const handleParseReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerRequestId || !selectedVendorId || !rawReplyZh.trim()) return;
    setParseFeedback(null);
    const res = await fetch("/api/admin/outreach/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        booking_request_id: drawerRequestId,
        private_vendor_id: selectedVendorId,
        raw_reply_zh: rawReplyZh,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setParseFeedback(
        data.log?.parsed_reply_json?.summary_en ?? "Reply parsed.",
      );
      showToast("Vendor reply parsed & logged");
      await loadData();
    }
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lodging_id: null,
        trail_id: "11111111-1111-4111-8111-111111111101",
        vendor_name_en: newVendorNameEn,
        vendor_name_zh: newVendorNameZh,
        contact_person_name: newContactPerson,
        wechat_id: newWechatId,
        phone_number: newPhone,
        net_rate_cny: newNetRate ? Number.parseInt(newNetRate, 10) : null,
        currency: "CNY",
        fulfillment_mode: newMode,
        licensed_partner_ref:
          newMode === "licensed_partner" ? newPartnerRef : null,
        hold_policy_notes: "Added via admin Rolodex",
        accepts_foreigners_verified_at: new Date().toISOString(),
        internal_notes: "Private admin record",
      }),
    });
    if (res.ok) {
      setNewVendorNameEn("");
      setNewVendorNameZh("");
      setNewContactPerson("");
      setNewWechatId("");
      setNewPhone("");
      setShowAddVendor(false);
      showToast("Private vendor added to Rolodex");
      await loadData();
    }
  };

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[#E2E4DD] bg-white p-6 shadow-xs">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDECEC] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B82929]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin-Only Private Ops
          </div>
          <h1 className="mt-3 text-xl font-extrabold text-[#1C201C]">
            Concierge CRM Sign-In
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#555D56]">
            Protected by server-side authentication &amp; Postgres RLS isolation.
            Vendor WeChat IDs, net rates, and encrypted traveler vaults are never
            exposed on public routes.
          </p>
          {isDevMode && (
            <p className="mt-3 rounded-xl bg-[#F6F6F3] p-2.5 font-mono text-xs text-[#2C5601] ring-1 ring-[#E2E4DD]">
              Dev token pre-filled: <strong>dev-concierge-admin-2026</strong>
            </p>
          )}
          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C201C]">
                Admin Access Token
              </label>
              <input
                type="password"
                required
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-sm text-[#1C201C] focus:border-[#2C5601] focus:bg-white focus:outline-none"
              />
            </div>
            {authError && (
              <p className="text-xs font-medium text-[#B82929]">{authError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-[#2C5601] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#214201]"
            >
              Sign In to Concierge CRM
            </button>
          </form>
        </div>
      </main>
    );
  }

  const tabs: { id: StatusTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: requests.length },
    {
      id: "new",
      label: "New",
      count: requests.filter((r) => matchesTab(r.status, "new")).length,
    },
    {
      id: "vendor_pinged",
      label: "Vendor Pinged",
      count: requests.filter((r) => matchesTab(r.status, "vendor_pinged")).length,
    },
    {
      id: "confirmed",
      label: "Confirmed",
      count: requests.filter((r) => matchesTab(r.status, "confirmed")).length,
    },
    {
      id: "completed",
      label: "Completed",
      count: requests.filter((r) => matchesTab(r.status, "completed")).length,
    },
  ];

  return (
    <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E4DD] pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#2C5601]">
            <Lock className="h-3.5 w-3.5 text-[#2C5601]" />
            RLS-Isolated Operator Workspace · Never Public
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C201C]">
            Private Concierge CRM
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddVendor((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2C5601] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#214201]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Private Vendor
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-semibold text-[#555D56] transition hover:bg-[#F6F6F3] hover:text-[#1C201C]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Optional Add Vendor Panel */}
      {showAddVendor && (
        <form
          onSubmit={handleAddVendor}
          className="rounded-2xl border border-[#E2E4DD] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1C201C]">
              Add Private Vendor to Rolodex
            </h2>
            <button
              type="button"
              onClick={() => setShowAddVendor(false)}
              className="text-xs text-[#555D56] hover:text-[#1C201C]"
            >
              Cancel
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <input
              required
              placeholder="Vendor Name (EN)"
              value={newVendorNameEn}
              onChange={(e) => setNewVendorNameEn(e.target.value)}
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-xs text-[#1C201C]"
            />
            <input
              required
              placeholder="客栈名称（简体中文）"
              value={newVendorNameZh}
              onChange={(e) => setNewVendorNameZh(e.target.value)}
              className="font-cjk rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-xs text-[#1C201C]"
            />
            <input
              required
              placeholder="Contact Person"
              value={newContactPerson}
              onChange={(e) => setNewContactPerson(e.target.value)}
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 text-xs text-[#1C201C]"
            />
            <input
              required
              placeholder="Private WeChat ID"
              value={newWechatId}
              onChange={(e) => setNewWechatId(e.target.value)}
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
            />
            <input
              required
              placeholder="Phone (+86-...)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
            />
            <input
              type="number"
              placeholder="Net Rate (CNY)"
              value={newNetRate}
              onChange={(e) => setNewNetRate(e.target.value)}
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
            />
            <select
              value={newMode}
              onChange={(e) =>
                setNewMode(
                  e.target.value as "pay_at_property_hold" | "licensed_partner",
                )
              }
              className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
            >
              <option value="pay_at_property_hold">pay_at_property_hold</option>
              <option value="licensed_partner">licensed_partner</option>
            </select>
            {newMode === "licensed_partner" && (
              <input
                required
                placeholder="Partner Ref (L-YN-...)"
                value={newPartnerRef}
                onChange={(e) => setNewPartnerRef(e.target.value)}
                className="rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
              />
            )}
            <button
              type="submit"
              className="rounded-full bg-[#2C5601] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#214201]"
            >
              Save Private Vendor
            </button>
          </div>
        </form>
      )}

      {/* Main 2-Column Operator Workspace */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Booking Request Queue (2 cols) */}
        <section className="space-y-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Inbox className="h-4 w-4 text-[#2C5601]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C201C]">
                Booking Request Queue
              </h2>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-[#2C5601] text-white"
                      : "bg-white text-[#555D56] ring-1 ring-[#D1D5CB] hover:text-[#1C201C]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                      activeTab === tab.id
                        ? "bg-white/20 text-white"
                        : "bg-[#F6F6F3] text-[#1C201C]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-3 md:hidden">
            {filteredRequests.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E4DD] bg-white p-6 text-center text-xs text-[#555D56]">
                No booking requests in this status bucket.
              </div>
            ) : (
              filteredRequests.map((r) => (
                <article
                  key={r.id}
                  onClick={() => openRequestDrawer(r)}
                  className="cursor-pointer space-y-2.5 rounded-2xl border border-[#E2E4DD] bg-white p-4 text-xs shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#1C201C]">
                      {r.reference_code}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClasses(r.status)}`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div>
                    <p className="font-mono font-semibold text-[#1C201C] tabular-nums">
                      {r.check_in_date} → {r.check_out_date}
                    </p>
                    <p className="text-[#555D56]">
                      {r.party_size} pax · {r.room_preferences}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E2E4DD] pt-2.5">
                    <span className="font-mono text-[#555D56]">
                      {r.vault_summary.nationality} ·{" "}
                      {r.vault_summary.masked_passport}
                    </span>
                    <span className="font-mono font-bold text-[#2C5601]">
                      {r.net_rate_cny !== null ? `¥${r.net_rate_cny}` : "TBD"}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#E2E4DD] bg-white shadow-2xs md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E4DD] bg-[#F6F6F3] text-[11px] font-bold uppercase tracking-wider text-[#555D56]">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Dates &amp; Room</th>
                  <th className="px-4 py-3">Encrypted Vault</th>
                  <th className="px-4 py-3">Channel / Net</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E4DD]">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-[#555D56]"
                    >
                      No booking requests in this status bucket.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => openRequestDrawer(r)}
                      className="cursor-pointer transition hover:bg-[#F6F6F3]"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#1C201C]">
                        {r.reference_code}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono font-semibold text-[#1C201C] tabular-nums">
                          {r.check_in_date} → {r.check_out_date}
                        </div>
                        <div className="text-[#555D56]">
                          {r.party_size} pax · {r.room_preferences}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-[#1C201C]">
                          {r.vault_summary.nationality} ·{" "}
                          {r.vault_summary.masked_passport}
                        </div>
                        <div className="text-[11px] text-[#555D56]">
                          Purge {r.vault_summary.purge_after.slice(0, 10)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        <div className="text-[11px] text-[#555D56]">
                          {r.fulfillment_channel}
                        </div>
                        <div className="font-bold text-[#2C5601]">
                          {r.net_rate_cny !== null ? `¥${r.net_rate_cny}` : "TBD"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClasses(r.status)}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openRequestDrawer(r);
                          }}
                          className="rounded-full border border-[#D1D5CB] bg-white px-3 py-1 text-[11px] font-semibold text-[#2C5601] transition hover:border-[#2C5601] hover:bg-[#E9F2DF]"
                        >
                          Open Drawer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Private Vendor Directory (Rolodex — 1 col) */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#2C5601]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1C201C]">
              Private Vendor Rolodex ({vendors.length})
            </h2>
          </div>

          <div className="space-y-3">
            {vendors.map((v) => (
              <article
                key={v.id}
                className="rounded-2xl border border-[#E2E4DD] bg-white p-4 text-xs shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#1C201C]">
                      {v.vendor_name_en}
                    </h3>
                    <p className="font-cjk text-[#555D56]">{v.vendor_name_zh}</p>
                  </div>
                  <span className="rounded-full bg-[#F6F6F3] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#2C5601] ring-1 ring-[#E2E4DD]">
                    {v.fulfillment_mode}
                  </span>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E2E4DD] pt-3">
                  <div>
                    <dt className="text-[10px] uppercase text-[#555D56]">
                      Private WeChat
                    </dt>
                    <dd className="font-mono font-semibold text-[#1D6FA5]">
                      {v.wechat_id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[#555D56]">
                      Net Rate
                    </dt>
                    <dd className="font-mono font-bold text-[#2C5601] tabular-nums">
                      {v.net_rate_cny !== null ? `¥${v.net_rate_cny} CNY` : "TBD"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[#555D56]">
                      Contact
                    </dt>
                    <dd className="text-[#1C201C]">{v.contact_person_name}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[#555D56]">
                      Phone
                    </dt>
                    <dd className="font-mono text-[#555D56]">{v.phone_number}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Slide-Over Booking Detail Drawer */}
      {activeRequest && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1C201C]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Booking Detail Workspace"
        >
          <div className="flex h-full w-full max-w-3xl flex-col border-l border-[#E2E4DD] bg-[#F6F6F3] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E4DD] bg-white px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-[#1C201C]">
                    {activeRequest.reference_code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClasses(activeRequest.status)}`}
                  >
                    {activeRequest.status}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-[#555D56] tabular-nums">
                  {activeRequest.check_in_date} → {activeRequest.check_out_date} ·{" "}
                  {activeRequest.party_size} pax · {activeRequest.fulfillment_channel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerRequestId(null)}
                aria-label="Close booking detail drawer"
                className="rounded-full p-1.5 text-[#555D56] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Vault + Status Transitions */}
              <div className="grid gap-4 rounded-2xl border border-[#E2E4DD] bg-white p-4 sm:grid-cols-2">
                <div className="space-y-1 text-xs">
                  <p className="inline-flex items-center gap-1 font-bold uppercase tracking-wide text-[#2C5601]">
                    <Lock className="h-3.5 w-3.5" />
                    Encrypted Vault Summary
                  </p>
                  <p className="font-mono text-[#1C201C]">
                    {activeRequest.vault_summary.masked_name} (
                    {activeRequest.vault_summary.nationality}) ·{" "}
                    {activeRequest.vault_summary.masked_passport}
                  </p>
                  <p className="text-[#555D56]">
                    Auto-purge:{" "}
                    <span className="font-mono font-semibold text-[#1C201C]">
                      {activeRequest.vault_summary.purge_after.slice(0, 10)}
                    </span>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#555D56]">
                    Update Workflow Status
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        "drafting_outreach",
                        "confirmed",
                        "completed",
                        "cancelled",
                      ] as BookingRequestStatus[]
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => void handleStatusChange(activeRequest.id, st)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                          activeRequest.status === st
                            ? "bg-[#2C5601] text-white"
                            : "border border-[#D1D5CB] bg-[#F6F6F3] text-[#1C201C] hover:border-[#2C5601]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vendor selector */}
              <div className="rounded-2xl border border-[#E2E4DD] bg-white p-4">
                <label className="block text-xs font-bold uppercase tracking-wide text-[#555D56]">
                  Target Private Vendor (Hidden from Public)
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] px-3 py-2 font-mono text-xs text-[#1C201C]"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vendor_name_zh} · WeChat: {v.wechat_id} · Net ¥
                      {v.net_rate_cny ?? "TBD"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Side-by-Side Mandarin Draft Generator + Reply Parser */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* 1-Click Mandarin WeChat Draft */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#E2E4DD] bg-white p-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C201C]">
                      <MessageSquareText className="h-4 w-4 text-[#2C5601]" />
                      1-Click Mandarin WeChat Draft
                    </div>
                    <p className="mt-1 text-[11px] text-[#555D56]">
                      Pre-fills dates, foreign passport registration check, and
                      settlement terms.
                    </p>

                    <button
                      type="button"
                      onClick={() => void handleGenerateDraft()}
                      className="mt-3 w-full rounded-full bg-[#2C5601] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#214201]"
                    >
                      Generate Mandarin Booking Draft
                    </button>

                    {generatedDraft && (
                      <div className="mt-3 space-y-2.5">
                        <div className="font-cjk whitespace-pre-wrap rounded-xl bg-[#F6F6F3] p-3 text-xs leading-relaxed text-[#1C201C] ring-1 ring-[#E2E4DD]">
                          {generatedDraft.draft_zh}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard
                              .writeText(generatedDraft.draft_zh)
                              .catch(() => {});
                            showToast("Copied 汉字 WeChat Draft");
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1C201C] px-3 py-2 text-xs font-bold text-white transition hover:bg-black"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy Mandarin Draft
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Structured Vendor Reply Parser */}
                <div className="rounded-2xl border border-[#E2E4DD] bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C201C]">
                    <Sparkles className="h-4 w-4 text-[#2C5601]" />
                    Vendor WeChat Reply Parser
                  </div>
                  <p className="mt-1 text-[11px] text-[#555D56]">
                    Paste raw Mandarin reply to extract net rate, hold deadline,
                    and passport OK.
                  </p>
                  <form onSubmit={handleParseReply} className="mt-3 space-y-2.5">
                    <textarea
                      rows={4}
                      value={rawReplyZh}
                      onChange={(e) => setRawReplyZh(e.target.value)}
                      className="font-cjk w-full rounded-xl border border-[#D1D5CB] bg-[#F6F6F3] p-3 text-xs text-[#1C201C]"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#1C201C] px-3 py-2 text-xs font-bold text-white transition hover:bg-black"
                    >
                      Parse Reply &amp; Update Booking
                    </button>
                  </form>

                  {parseFeedback && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#E9F2DF] p-3 text-xs text-[#2C5601] ring-1 ring-[#2C5601]/20">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{parseFeedback}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Request Outreach Logs */}
              {activeRequestLogs.length > 0 && (
                <div className="rounded-2xl border border-[#E2E4DD] bg-white p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#555D56]">
                    Outreach Audit Log ({activeRequestLogs.length})
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs">
                    {activeRequestLogs.map((log) => (
                      <li
                        key={log.id}
                        className="rounded-xl bg-[#F6F6F3] p-2.5 ring-1 ring-[#E2E4DD]"
                      >
                        <span className="font-mono font-bold text-[#2C5601]">
                          {log.direction}
                        </span>{" "}
                        ·{" "}
                        <span className="text-[#555D56]">
                          {log.parsed_reply_json?.summary_en ??
                            log.draft_zh?.slice(0, 72)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} />
    </main>
  );
}
