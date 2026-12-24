import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Nav from "@/components/Nav";
import BootIntro, { BOOT_GATE } from "@/components/BootIntro";
import { hasCV } from "@/lib/cv";
import SmoothScroll from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./globals.css";

// Editorial serif for display type; Geist stays for body, UI and labels.
const newsreader = localFont({
  src: [
    { path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Syed Khush | Full-Stack Developer & Data Analyst",
  description:
    "Computer Science Engineering graduate in Riyadh, Saudi Arabia, showcasing data analytics, business intelligence and software engineering projects.",
};

export const viewport: Viewport = { themeColor: "#0F1A2A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        {/* Decide before first paint whether the boot intro shows, so returning visitors never see a flash. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_GATE }} />
      </head>
      <body>
        <SmoothScroll />
        <BootIntro />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <Nav hasCV={hasCV} />
        {children}
      </body>
    </html>
  );
}
