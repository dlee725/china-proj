import Link from "next/link";
import { CheckCircle2, Globe2, Mountain, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E2E4DD] bg-[#F6F6F3] text-[#555D56]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-[#1C201C]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2C5601] text-white">
                <Mountain className="h-4 w-4" />
              </span>
              <span>
                Cloudstep <span className="font-cjk font-semibold text-[#555D56]">云步</span>
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-[#555D56]">
              Self-guided, legally open mountain hiking guides across China for
              international hikers—built on audited WGS-84 tracks, offline
              bilingual cards, and foreigner-ready mountain guesthouses.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <p className="font-bold uppercase tracking-wider text-[#1C201C]">
                Pilot Trails
              </p>
              <ul className="space-y-1.5">
                <li>
                  <Link
                    href="/trails/tiger-leaping-gorge-high-trail"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Tiger Leaping Gorge
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails/yubeng-village-meili-basecamp"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Yubeng Village Alpine Trails
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails/huangshan-west-sea-loop"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Huangshan &amp; West Sea
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-bold uppercase tracking-wider text-[#1C201C]">
                Explore &amp; Ops
              </p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/trails" className="hover:text-[#2C5601] hover:underline">
                    Trail Map Explorer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails?saved=1"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Saved Trails
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/concierge"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Concierge Admin CRM
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-[#E2E4DD] bg-white p-4 text-xs">
            <p className="font-bold text-[#1C201C]">Platform Standards</p>
            <div className="space-y-1.5">
              <p className="flex items-center gap-2">
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#2C5601]" />
                <span>Strict WGS-84 (EPSG:4326) · Zero GCJ-02 Drift</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2C5601]" />
                <span>100% Legally Open · Zero Wild/Closed Routes</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#2C5601]" />
                <span>Global Hosting · Passport-Ready Stays</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E4DD] pt-5 text-[11px] text-[#737B74]">
          <span>
            Cloudstep (云步) — Self-Guided China Hiking Platform
          </span>
          <span className="font-mono">
            CRS: EPSG:4326 · Licensed Partner &amp; Pay-at-Property Concierge
          </span>
        </div>
      </div>
    </footer>
  );
}
