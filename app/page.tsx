import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import QuickOrderSteps from '@/components/QuickOrderSteps';
import CustomFeaturedShowcase from '@/components/CustomFeaturedShowcase';
import CategoryShowcase from '@/components/CategoryShowcase';
import IndustryStylesShowcase from '@/components/IndustryStylesShowcase';
import Footer from '@/components/Footer';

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

export const metadata = {
  title: 'Executive Packs | Custom Packaging Manufacturer',
  description: 'Factory-direct custom packaging: Home & Kitchen boxes, E-commerce mailers, Heavy-duty cartons, Jars & Bottles, Wooden baskets, and ThermoCool insulation.',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F8FF] text-[#071330] selection:bg-sky-200 selection:text-[#00184F]">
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
