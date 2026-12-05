import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Map, ShieldCheck } from "lucide-react";
import {
  JetBrains_Mono,
  Noto_Sans_SC,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sc",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cloudstep — Self-Guided China Hiking",
  description:
    "Curated, legally open multi-day hikes across China for international travelers—with verified trail guides, real-time closure updates, and personal concierge booking for passport-friendly mountain guesthouses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${notoSansSC.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased">
        <nav className="sticky top-0 z-40 h-14 border-b border-[#E5E2DC] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-[#1C1917]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-white">
                <Compass className="h-4 w-4" />
              </span>
              <span className="flex items-baseline gap-1.5">
                <span>Cloudstep</span>
                <span className="font-cjk hidden text-xs font-medium text-[#57534E] sm:inline">
                  云步
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/trails"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#57534E] transition hover:bg-[#FAF9F6] hover:text-[#1B4332] sm:text-sm"
              >
                <Map className="h-3.5 w-3.5" />
                <span>Trails</span>
              </Link>
              <Link
                href="/admin/concierge"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1B4332]/40 hover:bg-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
                <span className="hidden sm:inline">Admin CRM</span>
                <span className="sm:hidden">Admin</span>
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
