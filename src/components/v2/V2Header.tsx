"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Bookmark, Compass, Mountain } from "lucide-react";
import { useSavedTrails } from "@/hooks/useSavedTrails";

function V2HeaderInner() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const { count } = useSavedTrails();

  const isSavedView =
    pathname === "/trails" && searchParams.get("saved") === "1";
  const isAtlas = pathname === "/trails" && !isSavedView;
  const isHome =
    pathname === "/" ||
    (pathname.startsWith("/trails/") && pathname !== "/trails");

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD8CD] bg-[#F5F2EB]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Brand Masthead */}
        <Link href="/" className="group flex items-baseline gap-2.5">
          <span className="font-editorial text-2xl font-normal tracking-tight text-[#181A18] transition group-hover:text-[#1E3A2F]">
            GoYonder
          </span>
          <span className="font-cjk text-sm font-medium text-[#5A5E58]">
            远行
          </span>
          <span className="hidden border-l border-[#DDD8CD] pl-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B84A27] sm:inline-block">
            Field Index
          </span>
        </Link>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-1 sm:gap-2"
        >
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
              isHome
                ? "bg-[#181A18] text-[#F5F2EB]"
                : "text-[#5A5E58] hover:bg-[#EAE5DA] hover:text-[#181A18]"
            }`}
          >
            <Mountain className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <Link
            href="/trails"
            className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
              isAtlas
                ? "bg-[#181A18] text-[#F5F2EB]"
                : "text-[#5A5E58] hover:bg-[#EAE5DA] hover:text-[#181A18]"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Atlas Map</span>
          </Link>

          <Link
            href="/trails?saved=1"
            className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
              isSavedView
                ? "bg-[#181A18] text-[#F5F2EB]"
                : "text-[#5A5E58] hover:bg-[#EAE5DA] hover:text-[#181A18]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Saved</span>
            <span className="font-mono text-[11px] tabular-nums opacity-80">
              ({count})
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function V2Header() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-[#DDD8CD] bg-[#F5F2EB]/95" />
      }
    >
      <V2HeaderInner />
    </Suspense>
  );
}
