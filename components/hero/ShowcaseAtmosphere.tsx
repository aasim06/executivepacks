'use client';

import React from 'react';

interface ShowcaseAtmosphereProps {
  haloRef: React.RefObject<HTMLDivElement>;
}

/**
 * Ambient midnight-navy studio lighting, left subtle dot texture, flowing translucent
 * electric-blue light trails, large glowing circular glass halo with bright lens flare,
 * floating metallic gold spheres, and subtle sparkling atmospheric particles.
 */
export default function ShowcaseAtmosphere({ haloRef }: ShowcaseAtmosphereProps) {
  return (
    <>
      {/* Deep Midnight-Navy Base & Radial Blue Studio Floor Illumination */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 62% 66% at 68% 46%, rgba(18, 118, 255, 0.38) 0%, rgba(7, 46, 132, 0.32) 44%, rgba(1, 13, 42, 0.96) 78%), radial-gradient(ellipse 68% 26% at 67% 92%, rgba(44, 172, 255, 0.28) 0%, transparent 72%), linear-gradient(160deg, #010C2A 0%, #031644 50%, #010D2B 100%)',
        }}
      />

      {/* Left-Edge Subtle Architectural Dot Matrix Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-44 pointer-events-none opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(92, 225, 255, 0.45) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
          WebkitMaskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
          maskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
        }}
      />

      {/* Curved Electric-Blue Studio Light Trails (Lower Left Sweep & Upper Right Arc) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
      >
        <defs>
          <linearGradient id="heroWaveLeft" x1="0%" y1="65%" x2="100%" y2="35%">
            <stop offset="0%" stopColor="#1E7BFF" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#3CD4FB" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0A3A9C" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="heroWaveRight" x1="15%" y1="85%" x2="100%" y2="5%">
            <stop offset="0%" stopColor="#093085" stopOpacity="0" />
            <stop offset="55%" stopColor="#1B7AFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#5CE1FF" stopOpacity="0.24" />
          </linearGradient>
        </defs>
        <path
          d="M-60 560 C 140 500, 290 610, 520 555 C 680 515, 760 470, 910 490 L 910 760 L -60 760 Z"
          fill="url(#heroWaveLeft)"
        />
        <path
          d="M-40 620 C 180 570, 320 655, 590 610 C 730 586, 820 545, 960 560"
          fill="none"
          stroke="rgba(92, 225, 255, 0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M 880 340 C 1060 280, 1240 160, 1480 40 L 1480 260 C 1290 320, 1110 390, 920 420 Z"
          fill="url(#heroWaveRight)"
        />
      </svg>

      {/* Large Glowing Circular Glass Halo Framing the Entire Showcase */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 pointer-events-none will-change-transform z-[5]"
        style={{ width: '700px', height: '700px', marginLeft: '-350px', marginTop: '-350px' }}
      >
        {/* Outer Atmospheric Radial Blue Bloom */}
        <div
          className="hero-halo-pulse absolute inset-4 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.44) 0%, rgba(16, 102, 245, 0.34) 48%, transparent 74%)',
          }}
        />

        {/* Large Translucent Glass Disc + Electric Cyan Luminous Border (516px Diameter) */}
        <div
          className="absolute left-[92px] top-[92px] right-[92px] bottom-[92px] rounded-full border-[2.5px] border-[#80EEFF]/90"
          style={{
            background:
              'radial-gradient(circle at 50% 34%, rgba(72, 202, 255, 0.24) 0%, rgba(13, 74, 196, 0.34) 50%, rgba(4, 24, 82, 0.16) 80%)',
            boxShadow:
              '0 0 38px rgba(56, 205, 255, 0.78), inset 0 4px 48px rgba(125, 235, 255, 0.36)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 58%, transparent 86%)',
            maskImage: 'linear-gradient(to bottom, black 58%, transparent 86%)',
          }}
        />

        {/* Subtle Inner Glass Specular Rim Highlight */}
        <div
          className="absolute left-[106px] top-[106px] right-[106px] bottom-[106px] rounded-full border border-white/20"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, black 35%, transparent 68%)',
            maskImage: 'linear-gradient(to bottom, black 35%, transparent 68%)',
          }}
        />

        {/* Bright Upper-Left Lens Star Glint on Halo Arc */}
        <div
          className="hero-sparkle absolute"
          style={{ left: '152px', top: '162px', width: '54px', height: '54px' }}
        >
          <div
            className="absolute inset-0 rounded-full blur-md"
            style={{ background: 'radial-gradient(circle, rgba(235,252,255,0.98) 0%, rgba(56,189,248,0) 70%)' }}
          />
          <div
            className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-full"
            style={{ background: 'linear-gradient(to bottom, transparent, #FFFFFF, transparent)' }}
          />
          <div
            className="absolute top-1/2 left-0 -translate-y-1/2 h-[2px] w-full"
            style={{ background: 'linear-gradient(to right, transparent, #FFFFFF, transparent)' }}
          />
        </div>

        {/* 3 Metallic Gold 3D Spheres */}
        <div
          className="hero-sphere-a absolute rounded-full"
          style={{
            left: '26px',
            top: '202px',
            width: '30px',
            height: '30px',
            background:
              'radial-gradient(circle at 32% 28%, #FFF7D6 0%, #E7B96B 34%, #9A6728 74%, #3D2309 100%)',
            boxShadow: '0 8px 18px rgba(2, 10, 38, 0.8), 0 0 14px rgba(253, 230, 138, 0.32)',
          }}
        />
        <div
          className="hero-sphere-b absolute rounded-full"
          style={{
            left: '214px',
            bottom: '162px',
            width: '22px',
            height: '22px',
            background:
              'radial-gradient(circle at 32% 28%, #FFF7D6 0%, #E7B96B 34%, #9A6728 74%, #3D2309 100%)',
            boxShadow: '0 6px 14px rgba(2, 10, 38, 0.85), 0 0 10px rgba(253, 230, 138, 0.28)',
          }}
        />
        <div
          className="hero-sphere-c absolute rounded-full"
          style={{
            right: '-18px',
            top: '188px',
            width: '20px',
            height: '20px',
            background:
              'radial-gradient(circle at 32% 28%, #FFF7D6 0%, #E7B96B 34%, #9A6728 74%, #3D2309 100%)',
            boxShadow: '0 6px 14px rgba(2, 10, 38, 0.85), 0 0 12px rgba(253, 230, 138, 0.35)',
          }}
        />

        {/* Subtle Atmospheric Sparkling Particles */}
        {[
          { left: '84px', top: '248px', size: '4px', delay: '0s' },
          { left: '214px', top: '96px', size: '5px', delay: '-0.8s' },
          { left: '496px', top: '122px', size: '4px', delay: '-1.5s' },
          { left: '598px', top: '312px', size: '3px', delay: '-2.2s' },
          { left: '44px', top: '366px', size: '3px', delay: '-1.1s' },
          { left: '554px', top: '208px', size: '5px', delay: '-2.7s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="hero-sparkle absolute rounded-full bg-[#C4F4FF]"
            style={{
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              animationDelay: dot.delay,
              boxShadow: '0 0 10px rgba(120, 235, 255, 0.95)',
            }}
          />
        ))}
      </div>
    </>
  );
}
