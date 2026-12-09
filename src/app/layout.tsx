import type { Metadata } from "next";
import {
  Fraunces,
  JetBrains_Mono,
  Noto_Sans_SC,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { V2Header } from "@/components/v2/V2Header";
import { V2Footer } from "@/components/v2/V2Footer";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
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

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Self-Guided China Hiking`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Curated, legally open hikes across western China for international travelers—with verified trail guides, offline tracks, and local booking support.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Self-Guided China Hiking`,
    description:
      "Curated, legally open hikes across western China for international travelers—with verified trail guides, offline tracks, and local booking support.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Self-Guided China Hiking`,
    description:
      "Curated, legally open hikes across western China for international travelers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${notoSansSC.variable} ${fraunces.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#F5F2EB] text-[#181A18] antialiased selection:bg-[#1E3A2F] selection:text-[#F5F2EB]">
        <V2Header />
        <main className="flex-1">{children}</main>
        <V2Footer />
      </body>
    </html>
  );
}
