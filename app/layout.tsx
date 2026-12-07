import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
import MobileBottomNav from "@/components/MobileBottomNav";
import PWAProvider from "@/components/PWAProvider";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, buildOrganizationJsonLd } from "@/lib/seo";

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
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "Executive Packs | Custom Packaging Manufacturer in Pakistan",
    template: "%s",
  },
  description:
    "From Impact to Intact — Factory-direct custom rigid, gable, bakery, carry bag, and retail packaging boxes in Lahore, Pakistan with direct WhatsApp ordering.",
  keywords: [
    "custom packaging boxes Pakistan",
    "custom printed boxes Lahore",
    "rigid setup boxes Pakistan",
    "bakery gable boxes",
    "corrugated mailer boxes",
    "Executive Packs",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Packaging Manufacturing",
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: "Executive Packs | Custom Printed Packaging Boxes",
    description:
      "From Impact to Intact — Factory-direct custom rigid, gable, bakery & retail packaging. Order from 25 boxes directly on WhatsApp.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Executive Packs — Custom Printed Packaging Boxes Showcase",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Executive Packs | Custom Printed Packaging Boxes",
    description:
      "From Impact to Intact — Factory-direct custom rigid, gable, bakery & retail packaging boxes.",
    images: [DEFAULT_OG_IMAGE],
  },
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
        <JsonLd data={buildOrganizationJsonLd()} />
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
