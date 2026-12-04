'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import ShowcaseAtmosphere from '@/components/hero/ShowcaseAtmosphere';
import DisplayPlatform from '@/components/hero/DisplayPlatform';
import HeroContent from '@/components/hero/HeroContent';
import ProductItem from '@/components/hero/ProductItem';
import LandedBoxCard from '@/components/hero/LandedBoxCard';
import type { ShowcaseBoxItem } from '@/components/hero/types';
import {
  DEFAULT_HERO_CARDS,
  HeroCardOverride,
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';
import { ArrowDown, Layers, Sparkles } from 'lucide-react';

/**
 * 4-product luxury showcase composition matching the reference design:
 * 1. Brown Gift Gable Box -> left foreground on its illuminated circular sub-platform
 * 2. Large Teal Rigid Box with black ribbon handle -> focal centerpiece on upper deck
 * 3. Gray Hexagon Rigid Box -> lower center-right foreground
 * 4. Gold & Cream Sweet Box -> elevated upper-right on glowing platform accent
 */
const SHOWCASE_BOXES: ShowcaseBoxItem[] = [
  {
    id: 'gable-box',
    name: 'Gift Gable Box',
    desc: 'Handle-top eco kraft carrier with satin ribbon for bakery & gifting.',
    specPill: 'FSC Kraft • Handle Top',
    ctaText: 'Order Gable Boxes',
    img: '/images/unboxing/box-gable.png',
    orderProductId: 'bakery-gable-carry-box',
    categoryHref: '/bakery-boxes',
    boxSize: 278,
    offsetX: 44,
    offsetY: 64,
    tiltDeg: 0,
    zIndex: 43,
    shadowWidthPct: 70,
    shadowOffsetY: 10,
  },
  {
    id: 'rigid-box',
    name: 'Rigid Box',
    desc: 'Heavy 1200 GSM greyboard rigid box with metallic gold foil finishing.',
    specPill: '1200 GSM • Gold Foil',
    ctaText: 'Order Rigid Boxes',
    img: '/images/unboxing/box-rigid-teal.png',
    orderProductId: 'rigid-magnetic-flip-box',
    categoryHref: '/rigid-boxes',
    boxSize: 344,
    offsetX: 256,
    offsetY: 2,
    tiltDeg: 0,
    zIndex: 42,
    shadowWidthPct: 76,
    shadowOffsetY: 16,
  },
  {
    id: 'hexagon-box',
    name: 'Hexagon Rigid Box',
    desc: 'Distinctive 6-sided lid & tray setup box with custom brand printing.',
    specPill: 'Rigid Setup • Die-Cut',
    ctaText: 'Order Hexagon Boxes',
    img: '/images/unboxing/box-hexagonal.png',
    orderProductId: 'rigid-magnetic-flip-box',
    categoryHref: '/rigid-boxes',
    boxSize: 214,
    offsetX: 394,
    offsetY: 126,
    tiltDeg: 0,
    zIndex: 44,
    shadowWidthPct: 68,
    shadowOffsetY: 14,
  },
  {
    id: 'sleeve-box',
    name: 'Sweet Box',
    desc: 'Luxury rigid sweet & mithai gift box with satin bow and divided tray.',
    specPill: 'Divided Tray • Gold Foil',
    ctaText: 'Order Sweet Boxes',
    img: '/images/unboxing/box-sweet.png',
    orderProductId: 'rigid-two-piece-box',
    categoryHref: '/gift-boxes',
    boxSize: 232,
    offsetX: 554,
    offsetY: 16,
    tiltDeg: 5,
    zIndex: 43,
    shadowWidthPct: 68,
    shadowOffsetY: 10,
  },
];

// Landed card order (strictly left-to-right so boxes never cross paths mid-scroll)
const LANDED_CARD_ORDER = [0, 1, 2, 3];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const hoveredCardIdxRef = useRef<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [heroOverrides, setHeroOverrides] = useState<HeroCardOverride[]>(DEFAULT_HERO_CARDS);

  useEffect(() => {
    setHeroOverrides(getCachedSiteCms().heroCards);
    void fetchAndSyncSiteCms().then((cms) => setHeroOverrides(cms.heroCards));
    const onSync = () => setHeroOverrides(getCachedSiteCms().heroCards);
    window.addEventListener(SITE_CMS_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const boxes = useMemo(
    () =>
      SHOWCASE_BOXES.map((base) => {
        const ov = heroOverrides.find((h) => h.id === base.id);
        return ov ? { ...base, ...ov } : base;
      }),
    [heroOverrides]
  );

  // DOM Refs for GPU-accelerated 120fps choreography
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const logoSlotRef = useRef<HTMLDivElement>(null);
  const landedHeaderRef = useRef<HTMLDivElement>(null);
  const floatingLogoRef = useRef<HTMLDivElement>(null);
  const logoMetricsRef = useRef<{ w: number; h: number }>({ w: 236, h: 46 });
  const logoAnchorRef = useRef<{ left: number; top: number; h: number } | null>(null);
  const mobCopyBottomRef = useRef<number>(360);
  const compareCtaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const platformRef = useRef<HTMLDivElement>(null);

  const boxElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const hoverValuesRef = useRef<number[]>([0, 0, 0, 0]);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const animFrameIdRef = useRef<number | null>(null);
  const isHeroVisibleRef = useRef(true);
  const mouseScreenRef = useRef({ x: 0, y: 0 });
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport, { passive: true });
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = mql.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    mql.addEventListener('change', onChange);

    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotionRef.current) return;
      mouseScreenRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      mql.removeEventListener('change', onChange);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    let cachedOffsetTop = 0;
    let cachedTotalScrollable = 1;
    let cachedTopOffset = 64;

    const measureLayout = () => {
      const el = containerRef.current;
      const stageEl = stageRef.current;
      if (!el) return;

      cachedTopOffset = window.innerWidth >= 640 ? 64 : 56;
      cachedOffsetTop = el.offsetTop;
      cachedTotalScrollable = Math.max(1, el.offsetHeight - (window.innerHeight - cachedTopOffset));

      const logoEl = floatingLogoRef.current;
      if (logoEl && logoEl.offsetWidth > 0) {
        logoMetricsRef.current = {
          w: logoEl.offsetWidth,
          h: logoEl.offsetHeight,
        };
      }

      if (stageEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const curT = clamp(currentProgressRef.current / 0.3);
        const curCopyShiftY = outCubic(curT) * 90;

        if (logoSlotRef.current && window.innerWidth >= 768) {
          const slotRect = logoSlotRef.current.getBoundingClientRect();
          if (slotRect.width > 0) {
            logoAnchorRef.current = {
              left: slotRect.left - stageRect.left,
              top: slotRect.top - stageRect.top + curCopyShiftY,
              h: slotRect.height || 46,
            };
          }
        }

        const copyInner = heroCopyRef.current?.firstElementChild;
        if (copyInner && window.innerWidth < 768) {
          const innerRect = copyInner.getBoundingClientRect();
          mobCopyBottomRef.current = innerRect.bottom - stageRect.top + curCopyShiftY;
        }
      }
    };

    measureLayout();
    window.addEventListener('resize', measureLayout, { passive: true });

    const updateTargetProgress = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const scrolled = scrollY - cachedOffsetTop + cachedTopOffset;
      targetProgressRef.current = clamp(scrolled / cachedTotalScrollable, 0, 1);
    };

    window.addEventListener('scroll', updateTargetProgress, { passive: true });
    updateTargetProgress();

    return () => {
      window.removeEventListener('resize', measureLayout);
      window.removeEventListener('scroll', updateTargetProgress);
    };
  }, []);

  // Continuous 60/120fps layout, parallax & scroll choreography loop
  useEffect(() => {
    let isRunning = true;

    const animate = () => {
      if (!isRunning || !isHeroVisibleRef.current) {
        animFrameIdRef.current = null;
        return;
      }

      const diff = targetProgressRef.current - currentProgressRef.current;
      currentProgressRef.current += prefersReducedMotionRef.current ? diff : diff * 0.14;
      const p = currentProgressRef.current;

      const stageEl = stageRef.current;
      const W = window.innerWidth;
      const H = stageEl ? stageEl.clientHeight : window.innerHeight - (W >= 640 ? 64 : 56);
      const isDesk = W >= 1024;
      const isMob = W < 768;

      // Hero left-content fades out smoothly during first 30% scroll
      const tCopy = clamp(p / 0.3);
      const eCopy = outCubic(tCopy);
      if (heroCopyRef.current) {
        heroCopyRef.current.style.opacity = `${1 - eCopy}`;
        heroCopyRef.current.style.transform = `translate3d(0, ${-eCopy * 90}px, 0)`;
        heroCopyRef.current.style.pointerEvents = eCopy > 0.65 ? 'none' : 'auto';
      }

      // Bottom scroll hint fades out immediately on scroll
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = `${clamp(1 - p * 6)}`;
      }

      // Proportional unit for desktop (1440x760 reference) & tablet (768..1023)
      const u = W >= 768 ? clamp(Math.min(W / 1440, H / 760), 0.52, 1.08) : 0.44;
      const mobAvailableH = Math.max(180, H - 64 - mobCopyBottomRef.current);
      const mobFit = clamp(Math.min(W / 390, mobAvailableH / 250), 0.72, 1.06);
      const mobStageCy =
        mobCopyBottomRef.current + mobAvailableH * 0.52 - H * 0.5;

      // Studio glowing halo & luxury circular display platform fade out smoothly on scroll
      const tPodiumFade = clamp(p / 0.24);
      const ePodiumFade = outCubic(tPodiumFade);
      const parallaxStageX = isMob || prefersReducedMotionRef.current
        ? 0
        : mouseScreenRef.current.x * 4 * (1 - ePodiumFade);
      const parallaxStageY = isMob || prefersReducedMotionRef.current
        ? 0
        : mouseScreenRef.current.y * 3 * (1 - ePodiumFade);

      if (haloRef.current) {
        const haloX = W >= 768 ? 276 * u + parallaxStageX * 0.6 : 0;
        const haloY = W >= 768
          ? -14 * u + ePodiumFade * 24 + parallaxStageY * 0.6
          : mobStageCy - 18 * mobFit + ePodiumFade * 14;
        const haloScale = W >= 768 ? u : 0.42 * mobFit;
        haloRef.current.style.opacity = `${1 - ePodiumFade}`;
        haloRef.current.style.transform = `translate3d(${haloX}px, ${haloY}px, 0) scale(${haloScale})`;
      }

      if (platformRef.current) {
        const platX = W >= 768 ? 290 * u + parallaxStageX : 0;
        const platY = W >= 768
          ? 74 * u + ePodiumFade * 24 + parallaxStageY
          : mobStageCy + 34 * mobFit + ePodiumFade * 14;
        const platScale = W >= 768 ? u : 0.39 * mobFit;
        platformRef.current.style.opacity = `${1 - ePodiumFade}`;
        platformRef.current.style.transform = `translate3d(${platX}px, ${platY}px, 0) scale(${platScale})`;
      }

      // Cards rise cleanly underneath aligned boxes
      const tCard = clamp((p - 0.36) / 0.36);
      const eCard = outCubic(tCard);

      // Landed header & Compare CTA reveal
      const tHeader = clamp((p - 0.48) / 0.28);
      const eHeader = outCubic(tHeader);
      if (landedHeaderRef.current) {
        landedHeaderRef.current.style.opacity = `${eHeader}`;
        landedHeaderRef.current.style.transform = `translate3d(0, ${(1 - eHeader) * -16}px, 0)`;
      }
      if (compareCtaRef.current) {
        compareCtaRef.current.style.opacity = `${eHeader}`;
        compareCtaRef.current.style.transform = `translate3d(0, ${(1 - eHeader) * 18}px, 0)`;
        compareCtaRef.current.style.pointerEvents = eHeader > 0.7 ? 'auto' : 'none';
      }

      // Floating dark-mode BrandLogo: anchored cleanly above "EST. 1984" at p=0 ->
      // glides smoothly to centered directly below "Printed, Packed & Delivered"
      const floatingLogoEl = floatingLogoRef.current;
      if (floatingLogoEl) {
        if (isMob) {
          floatingLogoEl.style.opacity = '0';
          floatingLogoEl.style.pointerEvents = 'none';
        } else {
          const tLogo = clamp(p / 0.66);
          const eLogo = inOut(tLogo);
          const { w: logoW, h: logoH } = logoMetricsRef.current;

          const containerW = Math.min(W, 1440);
          const containerLeft = (W - containerW) * 0.5;
          const containerPad = W >= 1280 ? 80 : W >= 1024 ? 56 : 32;
          const anchor = logoAnchorRef.current;

          const startScale = isDesk ? 1.04 : 0.94;
          const endScale = H < 620 ? 0.8 : isDesk ? 0.9 : 0.84;
          const curLogoScale = lerp(startScale, endScale, eLogo);

          const startLeft = anchor ? anchor.left : containerLeft + containerPad;
          const startCx = startLeft + (logoW * startScale) * 0.5;
          const endCx = W * 0.5;
          const curLogoCx = lerp(startCx, endCx, eLogo);

          const startCy = anchor
            ? anchor.top + anchor.h * 0.5
            : clamp(H * 0.14, 72, 118);
          const endCy = H < 620 ? 116 : clamp(H * 0.18, 126, 142);
          const logoArc = Math.sin(Math.PI * tLogo) * 14;
          const curLogoCy = lerp(startCy, endCy, eLogo) + logoArc;

          floatingLogoEl.style.opacity = '1';
          floatingLogoEl.style.pointerEvents = 'auto';
          floatingLogoEl.style.transform = `translate3d(${curLogoCx - logoW * 0.5}px, ${curLogoCy - logoH * 0.5}px, 0) scale(${curLogoScale})`;
        }
      }

      // Landed Card dimensions matched to CSS breakpoints
      const cardW = isMob
        ? Math.min(Math.floor((W - 28) / 2), 204)
        : W < 1024
          ? clamp(W * 0.22, 168, 224)
          : clamp(W * 0.195, 220, 265);
      const colSpacing = cardW * (isDesk ? 1.09 : 1.06);
      const deskCardTop = clamp(H * 0.405, 274, H - 346);

      const mobCardH = 240;
      const mobRowGap = H < 700 ? 12 : 16;
      const mobRow0Top = H < 700 ? 84 : Math.max(H * 0.142, 96);
      const mobRow1Top = mobRow0Top + mobCardH + mobRowGap;
      const mobColOffset = (cardW + 10) / 2;

      SHOWCASE_BOXES.forEach((box, i) => {
        const boxEl = boxElsRef.current[i];
        const cardEl = cardElsRef.current[i];
        if (!boxEl) return;

        const slotIdx = LANDED_CARD_ORDER[i];
        const boxDelay = slotIdx * 0.025;
        const tBox = clamp((p - boxDelay) / (0.64 - boxDelay * 0.4));
        const eBox = inOut(tBox);

        // 1. Exact starting (x, y, scale) positioned physically on the luxury display platform
        let sx: number;
        let sy: number;
        let sScale: number;

        if (W >= 768) {
          sx = box.offsetX * u;
          sy = box.offsetY * u;
          sScale = (box.boxSize / 230) * u;
        } else {
          const mobOffsetsX = [-96, -4, 54, 118];
          const mobOffsetsY = [24, -14, 42, 6];
          const mobScales = [0.49, 0.64, 0.42, 0.45];
          sx = mobOffsetsX[i] * mobFit;
          sy = mobStageCy + mobOffsetsY[i] * mobFit;
          sScale = mobScales[i] * mobFit;
        }

        // 2. Final Landed (x, y, scale) seated directly atop the 4 white cards
        const col = slotIdx % 2;
        const row = Math.floor(slotIdx / 2);
        const ex = isMob ? (col === 0 ? -mobColOffset : mobColOffset) : (slotIdx - 1.5) * colSpacing;
        const targetCardTop = isMob ? (row === 0 ? mobRow0Top : mobRow1Top) : deskCardTop;

        const ey = isMob
          ? targetCardTop + 36 - H * 0.5
          : targetCardTop - 2 - H * 0.5;

        const seatedScale = isMob ? clamp(cardW / 315, 0.54, 0.64) : isDesk ? clamp(cardW / 265, 0.78, 0.96) : 0.72;

        // Smooth glide trajectory + subtle desktop mouse parallax
        const arcOffset = -Math.sin(Math.PI * tBox) * (isMob ? 18 : 26);
        const parallaxFactor = isMob || prefersReducedMotionRef.current ? 0 : 1 - eBox;
        const parallaxX = mouseScreenRef.current.x * (4 + i * 1.8) * parallaxFactor;
        const parallaxY = mouseScreenRef.current.y * (3 + i * 1.4) * parallaxFactor;

        const curX = lerp(sx, ex, eBox) + parallaxX;
        const curY = lerp(sy, ey, eBox) + arcOffset + parallaxY;
        const curScale = lerp(sScale, seatedScale, eBox);
        const curTilt = lerp(box.tiltDeg, 0, eBox);

        // Hover interactive lift once cards are landed
        const isHovered = hoveredCardIdxRef.current === i && p > 0.62;
        hoverValuesRef.current[i] = lerp(hoverValuesRef.current[i] || 0, isHovered ? 1 : 0, 0.12);
        const hVal = hoverValuesRef.current[i];

        const hoverLift = hVal * (isMob ? -6 : -14);
        const hoverScale = curScale * (1 + hVal * 0.06);

        boxEl.style.opacity = '1';
        boxEl.style.zIndex = `${eBox > 0.75 ? 30 + (isHovered ? 10 : slotIdx) : box.zIndex}`;
        boxEl.style.transform = `translate3d(${curX}px, ${curY + hoverLift}px, 0) rotate(${curTilt}deg) scale(${hoverScale})`;

        if (cardEl) {
          const cardLift = hVal * (isMob ? -4 : -6);
          const cardY = targetCardTop + (1 - eCard) * (isMob ? 120 : 190) + cardLift;
          if (isMob) {
            cardEl.style.width = `${cardW}px`;
            cardEl.style.marginLeft = `${-cardW / 2}px`;
          } else {
            cardEl.style.width = '';
            cardEl.style.marginLeft = '';
          }
          cardEl.style.opacity = `${eCard}`;
          cardEl.style.transform = `translate3d(${ex}px, ${cardY}px, 0)`;
          cardEl.style.pointerEvents = eCard > 0.72 ? 'auto' : 'none';
        }
      });

      animFrameIdRef.current = requestAnimationFrame(animate);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry ? entry.isIntersecting : true;
        isHeroVisibleRef.current = visible;
        if (visible && animFrameIdRef.current === null) {
          animFrameIdRef.current = requestAnimationFrame(animate);
        }
      },
      { rootMargin: '250px 0px 250px 0px', threshold: 0.01 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      isRunning = false;
      observer.disconnect();
      if (animFrameIdRef.current !== null) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, []);

  const scrollToAllBoxes = () => {
    const el = document.getElementById('categories-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative h-[235vh] sm:h-[250vh] bg-[var(--hero-bg-obsidian)] text-white select-none overflow-clip"
    >
      {/* Sticky Viewport Matching Reference Hero Canvas */}
      <div
        ref={stageRef}
        className="sticky top-14 sm:top-16 left-0 w-full overflow-hidden flex flex-col justify-between h-[calc(100dvh_-_3.5rem)] sm:h-[calc(100vh_-_4rem)]"
      >
        {/* Atmospheric Lighting, Flowing Ribbons, Gold Spheres & Cyan Halo Ring */}
        <ShowcaseAtmosphere haloRef={haloRef} />

        {/* Continuous Dual-Tier Glossy Circular Display Stage & Satin Drape */}
        <DisplayPlatform platformRef={platformRef} />

        {/* LANDED HEADER (Reveals smoothly when cards glide into view) */}
        <div
          ref={landedHeaderRef}
          className="absolute top-4 sm:top-5 left-0 right-0 z-20 text-center pointer-events-none opacity-0 px-3 sm:px-4 will-change-transform"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3CD4FB]/15 border border-[#3CD4FB]/40 text-[#3CD4FB] text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1 backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-[#3CD4FB] shrink-0" />
            <span>Custom Packaging Box Styles</span>
          </div>
          <h2 className="text-[16px] sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
            Printed, Packed &amp; Delivered to Your Door
          </h2>
        </div>

        {/* FLOATING BRAND LOGO (Anchored above EST. 1984 at p=0 -> Centered below H2) */}
        <div
          ref={floatingLogoRef}
          className="hidden md:flex items-center absolute left-0 top-0 z-30 will-change-transform opacity-0 pointer-events-auto"
          style={{ transformOrigin: 'center center' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-5 -inset-y-3 rounded-full blur-xl opacity-75"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(60, 212, 251, 0.22) 0%, rgba(0, 88, 212, 0.12) 50%, transparent 78%)',
            }}
          />
          <Link
            href="/"
            aria-label="Executive Packs Home"
            className="relative z-10 inline-flex items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3CD4FB]"
          >
            <BrandLogo variant="dark" size="md" showTaglineLines />
          </Link>
        </div>

        {/* LEFT HERO CONTENT */}
        <HeroContent
          heroCopyRef={heroCopyRef}
          logoSlotRef={logoSlotRef}
          onBrowseClick={scrollToAllBoxes}
        />

        {/* 4 LANDING CARDS (Slide upward cleanly beneath the 4 boxes) */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {boxes.map((prod, idx) => (
            <LandedBoxCard
              key={prod.id}
              product={prod}
              isHovered={hoveredCardIdx === idx}
              isMobile={isMobile}
              setCardRef={(el) => {
                cardElsRef.current[idx] = el;
              }}
              onMouseEnter={() => {
                setHoveredCardIdx(idx);
                hoveredCardIdxRef.current = idx;
              }}
              onMouseLeave={() => {
                setHoveredCardIdx(null);
                hoveredCardIdxRef.current = null;
              }}
            />
          ))}
        </div>

        {/* 4 LUXURY 3D BOXES (On Display Platform -> Glide onto 4 Cards) */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {boxes.map((box, idx) => (
            <ProductItem
              key={box.id}
              box={box}
              index={idx}
              setBoxRef={(el) => {
                boxElsRef.current[idx] = el;
              }}
            />
          ))}
        </div>

        {/* LANDED BOTTOM ACTION ("Compare all box styles" pill) */}
        <div
          ref={compareCtaRef}
          className="hidden sm:flex justify-center pb-5 z-30 opacity-0 pointer-events-none will-change-transform"
        >
          <button
            type="button"
            onClick={scrollToAllBoxes}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md text-white text-xs font-bold transition shadow-lg whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
            <span>Compare All Packaging Box Styles</span>
            <ArrowDown className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
          </button>
        </div>

        {/* SCROLL-TO-EXPLORE PILL CENTERED NEAR BOTTOM */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-16 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex justify-center"
        >
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#DCEBFF] tracking-[0.12em] uppercase font-mono bg-[#031438]/90 px-4 py-1.5 rounded-full border border-[#3CD4FB]/35 backdrop-blur-md shadow-[0_6px_20px_rgba(0,10,40,0.6)] whitespace-nowrap">
            <span>SCROLL TO EXPLORE BOX CARDS</span>
            <ArrowDown className="w-3 h-3 text-[#3CD4FB] animate-bounce shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
