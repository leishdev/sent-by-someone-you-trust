import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari, Noto_Sans_Kannada } from "next/font/google";
import { SITE } from "@/components/Site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", preload: false });
const knda = Noto_Sans_Kannada({ subsets: ["kannada"], variable: "--font-knda", preload: false });

const description = "An unofficial design concept for when a hacked relative sends a dangerous file on WhatsApp. Working prototype, service blueprint and every edge state.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Sent by someone you trust: a concept", template: "%s | Sent by someone you trust" },
  description,
  authors: [{ name: "Leishemba Kanglei" }],
  openGraph: { title: "Sent by someone you trust", description: "When a hacked relative sends a dangerous file. An unofficial design concept by Leishemba Kanglei.", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "A phone showing a family chat where a file is labelled App file, not a photo or PDF" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f5f5f7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${deva.variable} ${knda.variable}`}>
      <body>{children}</body>
    </html>
  );
}
