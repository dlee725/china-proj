import Link from "next/link";
import { Mountain } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E2E4DD] bg-[#F6F6F3] text-[#555D56]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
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
              international hikers—with verified trail routes and personal
              concierge logistics.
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
                    href="/trails/wudi-lake-alpine-loop"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Wudi Lake Alpine Loop
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails/yubeng-xidang-access"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Yubeng Part 1: Xidang Access
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails/yubeng-sacred-waterfall"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Yubeng Part 2: Sacred Waterfall
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trails/yubeng-ninong-canyon"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    Yubeng Part 3: Ninong Canyon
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
                <li>
                  <Link
                    href="/admin/tracer"
                    className="hover:text-[#2C5601] hover:underline"
                  >
                    OSM GPX Tracer
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E4DD] pt-5 text-[11px] text-[#737B74]">
          <span>
            Cloudstep (云步) — Self-Guided China Hiking Platform
          </span>
          <span className="font-mono">
            Licensed Partner &amp; Pay-at-Property Concierge
          </span>
        </div>
      </div>
    </footer>
  );
}
