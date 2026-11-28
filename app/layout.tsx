import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
import MobileBottomNav from "@/components/MobileBottomNav";
import PWAProvider from "@/components/PWAProvider";

// Code-split heavy Voice & Chat AI packaging consultant for instant initial page render
const AIAgentConsultant = dynamic(() => import("@/components/AIAgentConsultant"), {
  ssr: false,
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#011C6B" },
    { media: "(prefers-color-scheme: dark)", color: "#03153B" },
  ],
};

export const metadata: Metadata = {
  applicationName: "Executive Packs",
  title: "Executive Packs | Custom Packaging Manufacturer",
  description:
    "Factory-direct custom packaging: Bakery boxes, rigid luxury boxes, carry bags, e-commerce mailers, and custom cartons with direct WhatsApp ordering.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Executive Packs",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="antialiased selection:bg-sky-200 selection:text-[#00184F]" suppressHydrationWarning>
        {children}
        <div className="print:hidden">
          <Suspense fallback={null}>
            <PWAProvider />
          </Suspense>
          {/* Global Floating WhatsApp Support Button (Above Mobile Nav) */}
          <WhatsAppButton />
          {/* Global Voice & Chat AI Packaging Consultant Agent (Above Mobile Nav) */}
          <Suspense fallback={null}>
            <AIAgentConsultant />
          </Suspense>
          {/* Native App-Style Bottom Navigation for Mobile Devices */}
          <MobileBottomNav />
        </div>
      </body>
    </html>
  );
}
