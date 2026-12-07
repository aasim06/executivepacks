import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  badgeText?: string;
  showTaglineLines?: boolean;
  compactOnMobile?: boolean;
}

export default function BrandLogo({
  variant = 'light',
  size = 'md',
  badgeText,
  showTaglineLines = false,
  compactOnMobile = false,
}: BrandLogoProps) {
  const isDark = variant === 'dark';

  const iconSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: compactOnMobile
      ? 'w-8 h-8 sm:w-9 sm:h-9 2xl:w-10 2xl:h-10 rounded-lg sm:rounded-xl'
      : 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl',
    lg: 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl',
  }[size];

  const titleSizes = {
    sm: 'text-sm sm:text-base',
    md: compactOnMobile ? 'text-[13px] sm:text-base 2xl:text-lg' : 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl',
  }[size];

  return (
    <div
      className={`inline-flex items-center group ${
        compactOnMobile ? 'gap-1.5 sm:gap-2 2xl:gap-3 min-w-0 sm:shrink-0' : 'gap-2.5 sm:gap-3 shrink-0'
      }`}
    >
      {/* Official Executive Packs Logo Emblem */}
      <div
        className={`relative ${iconSizes} overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105 ${
          isDark
            ? 'ring-1 ring-[#3CD4FB]/45 shadow-[0_0_20px_rgba(0,88,212,0.55)] bg-[#011C6B]'
            : 'ring-1 ring-[#0039A2]/25 shadow-md shadow-[#0039A2]/15 bg-[#011C6B]'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/executive-packs-logo.jpg"
          alt="Executive Packs Logo"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Crisp Brand Wordmark Matching the Logo */}
      <div className="flex flex-col leading-none min-w-0">
        <div className="flex items-center gap-1 sm:gap-2">
          <span
            className={`font-extrabold ${titleSizes} tracking-tight uppercase whitespace-nowrap ${
              isDark ? 'text-white' : 'text-[#041238]'
            }`}
          >
            EXECUTIVE{' '}
            <span className={isDark ? 'text-[#3CD4FB]' : 'text-[#0058D4]'}>
              PACKS
            </span>
          </span>

          {badgeText && (
            <span
              className={`text-[8px] sm:text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase border ${
                compactOnMobile ? 'hidden sm:inline-block' : ''
              } ${
                isDark
                  ? 'bg-[#3CD4FB]/15 text-[#3CD4FB] border-[#3CD4FB]/35'
                  : 'bg-[#E6F4FF] text-[#0039A2] border-[#99D6FF]'
              }`}
            >
              {badgeText}
            </span>
          )}
        </div>

        {showTaglineLines && (
          <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5 sm:mt-1">
            <span
              className={`h-[1.5px] rounded-full shrink-0 ${
                compactOnMobile ? 'w-2 sm:w-3.5' : 'w-2.5 sm:w-3.5'
              } ${isDark ? 'bg-[#3CD4FB]' : 'bg-[#0EA5E9]'}`}
            />
            <span
              className={`font-mono font-bold uppercase whitespace-nowrap ${
                compactOnMobile
                  ? 'text-[7px] sm:text-[9px] tracking-[0.06em] sm:tracking-[0.12em]'
                  : 'text-[8px] sm:text-[9px] tracking-[0.12em]'
              } ${isDark ? 'text-[#7DD3FC]' : 'text-[#0284C7]'}`}
            >
              From Impact to Intact
            </span>
            <span
              className={`h-[1.5px] rounded-full shrink-0 ${
                compactOnMobile ? 'w-2 sm:w-3.5' : 'w-2.5 sm:w-3.5'
              } ${isDark ? 'bg-[#3CD4FB]' : 'bg-[#0EA5E9]'}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
