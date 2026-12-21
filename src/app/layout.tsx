import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Nav from "@/components/Nav";
import BootIntro, { BOOT_GATE } from "@/components/BootIntro";
import { hasCV } from "@/lib/cv";
import "./globals.css";

const spaceGrotesk = localFont({
  src: [
    { path: "../../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Syed Khush | Computer Science Engineer & Data Analyst",
  description:
    "Computer Science Engineering graduate in Riyadh, Saudi Arabia, showcasing data analytics, business intelligence and software engineering projects.",
};

export const viewport: Viewport = { themeColor: "#0B1220" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* Decide before first paint whether the boot intro shows, so returning visitors never see a flash. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_GATE }} />
      </head>
      <body>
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
