'use client';

import React from 'react';
import Image from 'next/image';

interface DisplayPlatformProps {
  platformRef: React.RefObject<HTMLDivElement>;
}

/**
 * Multi-layered luxury 3D studio product stage with:
 * - Wide glossy dark-blue elliptical platform with thick metallic beveled edge & LED cyan rim
 * - Individual circular illuminated podiums beneath key foreground/side products
 * - Two staggered physical royal-blue silk satin fabric layers flowing behind the products
 * - Sweeping champagne-gold orbital light ribbon framing the showcase
 * - Soft floor reflection illumination underneath
 */
export default function DisplayPlatform({ platformRef }: DisplayPlatformProps) {
  return (
    <div
      ref={platformRef}
      aria-hidden="true"
      className="absolute left-1/2 top-1/2 pointer-events-none will-change-transform z-10"
      style={{
        width: '920px',
        height: '500px',
        marginLeft: '-460px',
        marginTop: '-250px',
      }}
    >
      {/* Sweeping Champagne-Gold Metallic Orbital Ribbons Behind Products */}
      <svg
        viewBox="0 0 920 500"
        className="hero-orbital-drift absolute inset-0 w-full h-full overflow-visible pointer-events-none z-0"
      >
        <defs>
          <linearGradient id="goldRibbonOuter" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#9E6E2A" stopOpacity="0.1" />
            <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#D69D46" stopOpacity="0.45" />
            <stop offset="82%" stopColor="#FEF0B5" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#8A5A1C" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="goldRibbonInner" x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#FFF5CC" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#C98D38" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FCE79C" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <path
          d="M 102 302 C 4 248, 34 128, 254 106"
          fill="none"
          stroke="url(#goldRibbonOuter)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 102 302 C 4 248, 34 128, 254 106"
          fill="none"
          stroke="#FFF8DB"
          strokeOpacity="0.72"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 684 122 C 864 162, 898 292, 712 336"
          fill="none"
          stroke="url(#goldRibbonInner)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 684 122 C 864 162, 898 292, 712 336"
          fill="none"
          stroke="#FFF8DB"
          strokeOpacity="0.68"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      {/* Soft Blue Floor Illumination & Studio Reflection Pool */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[10px] w-[870px] h-[130px] rounded-[50%] blur-2xl z-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.55) 0%, rgba(12, 92, 232, 0.30) 54%, transparent 78%)',
        }}
      />

      {/* TIER 1 (Wide Outer Glossy Display Stage Plinth with Thick Cylindrical Edge) */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-[1]"
        style={{ bottom: '46px', width: '850px', height: '160px' }}
      >
        <div
          className="absolute left-0 right-0 bottom-0 rounded-b-[50%]"
          style={{
            top: '62px',
            height: '98px',
            background:
              'linear-gradient(90deg, #010A26 0%, #06266A 18%, #1A6BE6 50%, #07286D 82%, #010A26 100%)',
            boxShadow:
              '0 24px 48px rgba(1, 8, 34, 0.96), inset 0 -5px 16px rgba(72, 219, 255, 0.48)',
            borderBottom: '2px solid rgba(110, 232, 255, 0.7)',
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-[126px] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, #0D4CA8 0%, #052260 58%, #021036 100%)',
            border: '2px solid rgba(120, 236, 255, 0.94)',
            boxShadow:
              '0 0 28px rgba(56, 189, 248, 0.78), inset 0 4px 18px rgba(165, 243, 252, 0.65)',
          }}
        />
      </div>

      {/* TIER 2 (Upper Inner Glossy Display Stage Deck) */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-[2]"
        style={{ bottom: '76px', width: '690px', height: '124px' }}
      >
        <div
          className="absolute left-0 right-0 bottom-0 rounded-b-[50%]"
          style={{
            top: '48px',
            height: '76px',
            background:
              'linear-gradient(90deg, #020E30 0%, #082B78 24%, #1E74F2 52%, #07276A 80%, #020E30 100%)',
            borderBottom: '1.5px solid rgba(92, 225, 255, 0.55)',
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-[100px] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 44%, #1258C2 0%, #052463 60%, #021138 100%)',
            border: '1.5px solid rgba(130, 238, 255, 0.85)',
            boxShadow:
              '0 0 20px rgba(56, 189, 248, 0.58), inset 0 3px 14px rgba(186, 245, 255, 0.58)',
          }}
        />
      </div>

      {/* Individual Illuminated Circular Podium — Left Foreground (Brown Gift Box) */}
      <div
        className="absolute z-[3] rounded-[50%]"
        style={{
          left: '94px',
          bottom: '92px',
          width: '238px',
          height: '64px',
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(20, 118, 248, 0.58) 0%, rgba(5, 34, 96, 0.78) 68%, transparent 100%)',
          border: '1.5px solid rgba(120, 234, 255, 0.88)',
          boxShadow: '0 0 20px rgba(56, 189, 248, 0.58), inset 0 2px 10px rgba(186, 245, 255, 0.55)',
        }}
      />

      {/* Individual Illuminated Circular Podium — Lower Center-Right (Hexagonal Box) */}
      <div
        className="absolute z-[3] rounded-[50%]"
        style={{
          left: '454px',
          bottom: '74px',
          width: '216px',
          height: '52px',
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(20, 118, 248, 0.45) 0%, rgba(5, 34, 96, 0.68) 68%, transparent 100%)',
          border: '1.5px solid rgba(114, 232, 255, 0.8)',
          boxShadow: '0 0 18px rgba(56, 189, 248, 0.48), inset 0 2px 8px rgba(186, 245, 255, 0.48)',
        }}
      />

      {/* REALISTIC FLOWING ROYAL-BLUE SILK SATIN FABRIC (Behind All Packaging Products) */}
      {/* Secondary Lower/Deep Silk Fold Layer (Slower Offset Wave Timing) */}
      <div
        className="hero-silk-wave-b absolute pointer-events-none z-[4] opacity-75"
        style={{ left: 'calc(50% + 14px)', marginLeft: '-360px', bottom: '96px', width: '720px', height: '248px' }}
      >
        <Image
          src="/images/unboxing/silk-drape.png"
          alt=""
          width={1197}
          height={411}
          priority
          sizes="720px"
          className="w-full h-full object-contain brightness-90 saturate-110 filter drop-shadow-[0_14px_26px_rgba(2,10,44,0.85)]"
        />
      </div>

      {/* Primary Draped Silk Satin Fabric Wave Across Platform Behind Products */}
      <div
        className="hero-silk-wave-a absolute pointer-events-none z-[5]"
        style={{ left: 'calc(50% + 18px)', marginLeft: '-375px', bottom: '104px', width: '750px', height: '258px' }}
      >
        <Image
          src="/images/unboxing/silk-drape.png"
          alt="Royal blue flowing silk fabric drape"
          width={1197}
          height={411}
          priority
          sizes="750px"
          className="w-full h-full object-contain filter drop-shadow-[0_18px_32px_rgba(1,8,38,0.9)]"
        />
      </div>
    </div>
  );
}
