"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  Compass,
  Mountain,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useSavedTrails } from "@/hooks/useSavedTrails";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useSavedTrails();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSavedView, setIsSavedView] = useState(false);

  useEffect(() => {
    const syncQueryState = () => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      setIsSavedView(pathname === "/trails" && params.get("saved") === "1");
      if (pathname === "/trails") {
        setSearchQuery(params.get("q") ?? "");
      }
    };

    syncQueryState();
    window.addEventListener("popstate", syncQueryState);
    return () => window.removeEventListener("popstate", syncQueryState);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/trails?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/trails");
    }
  };

  const exploreActive = pathname.startsWith("/trails") && !isSavedView;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#E2E4DD] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-5 sm:gap-7">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-tight text-[#1C201C]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2C5601] text-white shadow-2xs">
              <Mountain className="h-4.5 w-4.5" />
            </span>
            <span className="flex items-baseline gap-1.5">
              <span>Cloudstep</span>
              <span className="font-cjk hidden text-xs font-semibold text-[#555D56] sm:inline">
                云步
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 sm:gap-2"
          >
            <Link
              href="/trails"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                exploreActive
                  ? "bg-[#E9F2DF] text-[#2C5601]"
                  : "text-[#555D56] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>Explore</span>
            </Link>

            <Link
              href="/trails?saved=1"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                isSavedView
                  ? "bg-[#E9F2DF] text-[#2C5601]"
                  : "text-[#555D56] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span>Saved</span>
              {count > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2C5601] px-1.5 font-mono text-[11px] font-bold text-white tabular-nums">
                  {count}
                </span>
              )}
            </Link>
          </nav>
        </div>

        {pathname !== "/" && (
          <form
            onSubmit={handleSearchSubmit}
            className="hidden max-w-md flex-1 items-center md:flex"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737B74]" />
              <input
                id="header-trail-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trails, provinces, or 中文名称..."
                aria-label="Search verified China trails"
                className="h-10 w-full rounded-full border border-[#D1D5CB] bg-[#F6F6F3] pl-10 pr-9 text-sm text-[#1C201C] placeholder:text-[#737B74] transition focus:border-[#2C5601] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C5601]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#737B74] hover:bg-[#EFEFE9] hover:text-[#1C201C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </form>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/admin/concierge"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
              pathname.startsWith("/admin")
                ? "border-[#2C5601] bg-[#2C5601] text-white"
                : "border-[#D1D5CB] bg-white text-[#1C201C] hover:border-[#2C5601] hover:bg-[#F6F6F3]"
            }`}
          >
            <ShieldCheck
              className={`h-4 w-4 ${
                pathname.startsWith("/admin") ? "text-white" : "text-[#2C5601]"
              }`}
            />
            <span className="hidden sm:inline">Admin CRM</span>
            <span className="sm:hidden">Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
