import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Sentinel Bharat — Detect Early. Alert Instantly. Protect Lives.",
  description: "Independent India-focused disaster monitoring, satellite thermal observation, CAP warning aggregation, geospatial risk scoring, and emergency alert platform.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/logo.svg", apple: "/icons/apple-touch-icon.png" }
};

export const viewport: Viewport = { themeColor: "#060c18", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}