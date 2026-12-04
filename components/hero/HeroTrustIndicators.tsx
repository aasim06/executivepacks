'use client';

import React from 'react';

export default function HeroTrustIndicators() {
  return (
    <div className="hero-enter-delay-3 mt-5 sm:mt-6 pt-1 max-w-[460px] mx-auto md:mx-0 flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-2.5 text-[11px] sm:text-xs text-slate-300">
      <div className="flex items-center gap-1 text-[#3CD4FB]">
        <span className="tracking-wider drop-shadow-[0_0_8px_rgba(60,212,251,0.5)]">★★★★★</span>
        <span className="font-extrabold text-white ml-1">4.9/5</span>
      </div>
      <span className="text-slate-500">•</span>
      <span className="font-medium text-slate-200">5,000+ Brands</span>
      <span className="text-slate-500 hidden sm:inline">•</span>
      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Direct Factory Floor
      </span>
    </div>
  );
}
