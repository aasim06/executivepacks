import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import QuickOrderSteps from '@/components/QuickOrderSteps';
import CustomFeaturedShowcase from '@/components/CustomFeaturedShowcase';
import CategoryShowcase from '@/components/CategoryShowcase';
import IndustryStylesShowcase from '@/components/IndustryStylesShowcase';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { buildHomepageFaqJsonLd, buildPageMetadata } from '@/lib/seo';

// Code-split below-the-fold interactive modules
/*
const LivePriceCalculator = dynamic(() => import('@/components/LivePriceCalculator'), {
  loading: () => (
    <div className="py-24 bg-[#EEF4FF] flex items-center justify-center">
      <div className="text-xs font-mono font-bold text-[#0039A2] animate-pulse">Loading Custom Box Configurator...</div>
    </div>
  ),
});
*/

/*
const LogoCustomizer = dynamic(() => import('@/components/LogoCustomizer'), {
  loading: () => (
    <div className="py-24 bg-[#011C6B] flex items-center justify-center">
      <div className="text-xs font-mono font-bold text-[#3CD4FB] animate-pulse">Loading 3D Customizer Studio...</div>
    </div>
  ),
});
*/

const WhyExecutivePacks = dynamic(() => import('@/components/WhyExecutivePacks'), {
  loading: () => (
    <div className="py-24 bg-[#EEF4FF] flex items-center justify-center">
      <div className="text-xs font-mono font-bold text-[#0039A2] animate-pulse">Loading Pillars...</div>
    </div>
  ),
});

const AboutSection = dynamic(() => import('@/components/AboutSection'), {
  loading: () => (
    <div className="py-24 bg-[#F5F8FF] flex items-center justify-center">
      <div className="text-xs font-mono font-bold text-[#0039A2] animate-pulse">Loading About Section...</div>
    </div>
  ),
});

const TestimonialsSection = dynamic(() => import('@/components/TestimonialsSection'), {
  loading: () => (
    <div className="py-24 bg-[#000A45] flex items-center justify-center">
      <div className="text-xs font-mono font-bold text-[#3CD4FB] animate-pulse">Loading Testimonials...</div>
    </div>
  ),
});

export const metadata: Metadata = buildPageMetadata({
  title: 'Executive Packs | Custom Printed Packaging Boxes Manufacturer (Est. 1984)',
  description:
    'From Impact to Intact — Factory-direct custom rigid boxes, gable boxes, bakery boxes, carry bags, and retail cartons across Pakistan. Order from 25 boxes directly on WhatsApp.',
  path: '/',
  keywords: [
    'custom printed boxes Pakistan',
    'custom packaging manufacturer Lahore',
    'rigid boxes wholesale Pakistan',
    'bakery gable boxes',
    'sweet gift boxes',
    'custom corrugated mailers',
    'Executive Packs',
  ],
});

export default function Home() {
  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#F5F8FF] text-[#071330] selection:bg-sky-200 selection:text-[#00184F]">
      <JsonLd data={buildHomepageFaqJsonLd()} />
      {/* 1. Header Navigation */}
      <Navbar />

      {/* 2. Hero Section (Scroll-Choreographed 4 Boxes -> 4 Spotlight Cards) */}
      <Suspense fallback={<div className="h-[100vh] bg-[#020B2D]" />}>
        <Hero />
      </Suspense>

      {/* 2B. Easy 3-Step Ordering Guide for Every Visitor */}
      <QuickOrderSteps />

      {/* 2C. Admin Custom Featured Cards & Spotlight Banner */}
      <CustomFeaturedShowcase />

      {/* 3. Executive Packs Originals Showcase */}
      <CategoryShowcase />

      {/* 3B. Live CAD DieLine Builder & Quick WhatsApp Configurator (Hidden per request — preserve LivePriceCalculator component) */}
      {/* <LivePriceCalculator /> */}

      {/* 4. Separate Reference Showcase Across 25 Industries (Option 1) */}
      <IndustryStylesShowcase />

      {/* 5. Interactive Mockup Studio (Hidden per request — preserve LogoCustomizer component) */}
      {/* <LogoCustomizer /> */}

      {/* 6. Why Executive Packs — The 4 Pillars We Stand On */}
      <Suspense fallback={<div className="py-24 bg-[#EEF4FF]" />}>
        <WhyExecutivePacks />
      </Suspense>

      {/* 7. About Section — 42 Years Heritage, Trust, Stats & Timeline */}
      <Suspense fallback={<div className="py-24 bg-[#F5F8FF]" />}>
        <AboutSection />
      </Suspense>

      {/* 8. Testimonials — 6 Client Reviews with Auto-Carousel */}
      <Suspense fallback={<div className="py-24 bg-[#000A45]" />}>
        <TestimonialsSection />
      </Suspense>

      {/* 9. Footer */}
      <Footer />
    </main>
  );
}
