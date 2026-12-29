import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, Noto_Sans_Devanagari, Noto_Sans_Kannada, Roboto } from "next/font/google";
import { SITE } from "@/components/Site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument" });
const roboto = Roboto({ subsets: ["latin"], variable: "--font-roboto" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", preload: false });
const knda = Noto_Sans_Kannada({ subsets: ["kannada"], variable: "--font-knda", preload: false });

const description = "An unofficial design concept for when a hacked relative sends a dangerous file on WhatsApp. Working prototype, service blueprint and every edge state.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Sent by someone you trust", template: "%s | Sent by someone you trust" },
  description,
  authors: [{ name: "Leishemba Kanglei" }],
  openGraph: { title: "Sent by someone you trust", description: "When a hacked relative sends a dangerous file. An unofficial design concept by Leishemba Kanglei.", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "A phone showing a family chat where a file is labelled App file, not a photo or PDF" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f1eee8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${serif.variable} ${roboto.variable} ${deva.variable} ${knda.variable}`}>
      <body>{children}</body>
    </html>
  );
}
