import Link from "next/link";

export function V2Footer() {
  return (
    <footer className="border-t border-[#2E312D] bg-[#181A18] text-[#F5F2EB]">
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-9">
            <div className="flex items-baseline gap-2.5">
              <span className="font-editorial text-2xl text-[#F5F2EB]">
                GoYonder
              </span>
              <span className="font-cjk text-sm text-[#A9A69C]">远行</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B84A27]">
                Field Edition
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A9A69C]">
              Independent topographic route guides, audited elevation profiles,
              and local booking support for self-guided mountain hiking across
              western China.
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A9A69C]">
              Index
            </p>
            <ul className="space-y-2 text-sm text-[#E5E0D5]">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/trails"
                  className="hover:text-white hover:underline"
                >
                  Interactive Atlas Map
                </Link>
              </li>
              <li>
                <Link
                  href="/trails?saved=1"
                  className="hover:text-white hover:underline"
                >
                  Saved Routes
                </Link>
              </li>
              <li>
                <Link
                  href="/destinations/yunnan"
                  className="hover:text-white hover:underline"
                >
                  Yunnan Hiking Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/china-gps-offset-gcj02-garmin-gaia"
                  className="hover:text-white hover:underline"
                >
                  China GPS Offset Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/lodging"
                  className="hover:text-white hover:underline"
                >
                  Lodging &amp; Transport Guide
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#2E312D] pt-6 font-mono text-[11px] text-[#8E8B82] sm:flex-row sm:items-center">
          <span>GOYONDER · YUNNAN &amp; WESTERN CHINA TRAILS</span>
          <span>INDEPENDENT ALPINE ROUTES &amp; TOPOGRAPHIC GUIDES</span>
        </div>
      </div>
    </footer>
  );
}
