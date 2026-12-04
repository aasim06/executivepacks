'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ShowcaseBoxItem } from '@/components/hero/types';

interface LandedBoxCardProps {
  product: ShowcaseBoxItem;
  isHovered: boolean;
  isMobile: boolean;
  setCardRef: (el: HTMLDivElement | null) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export default function LandedBoxCard({
  product,
  isHovered,
  isMobile,
  setCardRef,
  onMouseEnter,
  onMouseLeave,
}: LandedBoxCardProps) {
  return (
    <div
      ref={setCardRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`absolute left-1/2 top-0 w-[176px] sm:w-[172px] md:w-[220px] lg:w-[265px] -ml-[88px] sm:-ml-[86px] md:-ml-[110px] lg:-ml-[132px] bg-white text-[#041238] rounded-[20px] sm:rounded-[24px] overflow-hidden shadow-[0_12px_30px_-8px_rgba(0,10,69,0.45)] flex flex-col justify-between will-change-transform opacity-0 pointer-events-none transition-[border-color,box-shadow] duration-200 border ${
        isHovered
          ? 'border-[#3CD4FB] shadow-[0_22px_44px_-8px_rgba(60,212,251,0.45)] ring-2 ring-[#3CD4FB]/45'
          : 'border-slate-200/90'
      }`}
      style={{
        height: isMobile ? '240px' : '308px',
        paddingTop: isMobile ? '94px' : '116px',
        paddingBottom: isMobile ? '12px' : '22px',
        paddingLeft: isMobile ? '10px' : '18px',
        paddingRight: isMobile ? '10px' : '18px',
      }}
    >
      <div className="flex flex-col justify-between h-full text-center">
        <div>
          <div className="inline-flex items-center justify-center px-2 sm:px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[8px] sm:text-[9px] font-bold text-[#0039A2] tracking-wider uppercase mb-1 sm:mb-2 whitespace-nowrap max-w-full truncate">
            {product.specPill}
          </div>
          <h3 className="font-extrabold text-[13px] sm:text-base lg:text-lg text-[#041238] tracking-tight leading-tight">
            {product.name}
          </h3>
          <div className="mt-1 sm:mt-1.5">
            <p className="text-[10px] sm:text-[11px] text-slate-500 leading-[1.3] sm:leading-snug line-clamp-2 overflow-hidden font-medium">
              {product.desc}
            </p>
          </div>
        </div>

        <div className="pt-1.5 sm:pt-2 space-y-1 sm:space-y-2">
          <Link
            href={`/order?productId=${encodeURIComponent(product.orderProductId)}`}
            className="w-full py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-[11px] sm:text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span className="sm:hidden">Order Now</span>
            <span className="hidden sm:inline truncate">{product.ctaText}</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#3CD4FB] shrink-0" />
          </Link>

          <Link
            href={product.categoryHref}
            className="block text-[10px] sm:text-[11px] font-semibold text-[#0058D4] hover:text-[#0039A2] underline underline-offset-2 transition whitespace-nowrap"
          >
            <span className="sm:hidden">Explore Details</span>
            <span className="hidden sm:inline">Explore Style Details</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
