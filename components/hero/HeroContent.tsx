'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Gift, Package, Play, Zap } from 'lucide-react';
import HeroTrustIndicators from '@/components/hero/HeroTrustIndicators';

interface HeroContentProps {
  heroCopyRef: React.RefObject<HTMLDivElement>;
  logoSlotRef: React.RefObject<HTMLDivElement>;
  onBrowseClick: () => void;
}

export default function HeroContent({
  heroCopyRef,
  logoSlotRef,
  onBrowseClick,
}: HeroContentProps) {
  return (
    <div
      ref={heroCopyRef}
      className="relative z-20 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 flex-1 flex flex-col justify-start pt-3 sm:pt-6 md:pt-0 md:justify-center pointer-events-none will-change-transform"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center w-full">
        {/* Left Column (~44% visual budget on desktop, centered on small mobile) */}
        <div className="md:col-span-5 lg:col-span-5 max-w-[520px] mx-auto md:mx-0 pointer-events-auto text-center md:text-left">
          {/* Exact anchor slot for the floating desktop BrandLogo at p=0 */}
          <div
            ref={logoSlotRef}
            aria-hidden="true"
            className="hidden md:block h-[46px] mb-4 sm:mb-5"
          />

          {/* Heritage Badge */}
          <div className="hero-enter inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#062254]/80 border border-[#3CD4FB]/40 text-[#5CE1FF] text-[10px] sm:text-[11px] font-extrabold tracking-[0.14em] uppercase mb-3 sm:mb-4 backdrop-blur-md shadow-[0_0_16px_rgba(60,212,251,0.16)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3CD4FB] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3CD4FB]" />
            </span>
            <span>EST. 1984 • FACTORY DIRECT</span>
          </div>

          {/* 3-Line Editorial Headline Matching Reference */}
          <h1 className="hero-enter-delay-1 text-[31px] sm:text-[42px] md:text-[38px] lg:text-[48px] xl:text-[56px] 2xl:text-[62px] font-extrabold text-white tracking-[-0.025em] leading-[1.03] mb-3.5 sm:mb-4 drop-shadow-[0_6px_22px_rgba(1,8,34,0.65)]">
            Design &amp; Order
            <br />
            Custom
            <br />
            <span className="relative inline-block pb-1">
              <span className="bg-gradient-to-r from-[#5CE1FF] via-[#27C8FF] to-[#0D9EFF] bg-clip-text text-transparent">
                Printed Boxes
              </span>
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-[#5CE1FF] via-[#29C8FF] to-[#0D9EFF] shadow-[0_0_12px_rgba(60,212,251,0.85)]"
              />
            </span>
          </h1>

          {/* Muted Blue-White Description */}
          <p className="hero-enter-delay-2 text-xs sm:text-[15px] md:text-[14px] lg:text-[15.5px] text-[#C8D9F6] font-medium leading-[1.55] mb-4 sm:mb-5 max-w-[465px] mx-auto md:mx-0">
            Choose your box style, share quantity &amp; size, and confirm your order directly on WhatsApp. No middleman markup.
          </p>

          {/* Feature Pills */}
          <div className="hero-enter-delay-2 flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-2.5 mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/85 backdrop-blur-md border border-[#2C64B8]/60 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap shadow-xs">
              <Package className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              <span>From 25 Boxes</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/85 backdrop-blur-md border border-[#2C64B8]/60 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap shadow-xs">
              <Zap className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              <span>5–7 Days Delivery</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/85 backdrop-blur-md border border-[#2C64B8]/60 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap shadow-xs">
              <Gift className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              <span>Free CAD DieLine</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="hero-enter-delay-3 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <Link
              href="/order"
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#45E3FF] via-[#27CEFF] to-[#11B8FF] hover:from-[#64EAFF] hover:to-[#29C8FF] text-[#021236] font-extrabold text-xs sm:text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-[0_0_28px_rgba(50,210,255,0.55),0_10px_24px_-6px_rgba(14,165,233,0.65)] hover:shadow-[0_0_38px_rgba(69,227,255,0.75)] active:scale-98 whitespace-nowrap shrink-0"
            >
              <span>Start Your Order</span>
              <ArrowRight className="w-4 h-4 text-[#021236] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={onBrowseClick}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0A2252]/80 hover:bg-[#133370]/90 backdrop-blur-md text-white border border-[#5B87D8]/45 hover:border-[#3CD4FB]/60 font-bold text-xs sm:text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-sm whitespace-nowrap shrink-0"
            >
              <Play className="w-3 h-3 fill-white text-white shrink-0" />
              <span>Browse Designs &amp; Boxes</span>
            </button>
          </div>

          {/* Trust Row */}
          <HeroTrustIndicators />
        </div>

        {/* Right ~58% reserved visually for the luxury 3D showcase stage */}
        <div className="hidden md:block md:col-span-7 lg:col-span-7 h-full pointer-events-none" />
      </div>
    </div>
  );
}
