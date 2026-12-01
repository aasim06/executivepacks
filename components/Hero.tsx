
'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import {
  DEFAULT_HERO_CARDS,
  HeroCardOverride,
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';
import {
  ArrowDown,
  ArrowRight,
  Package,
  Zap,
  Gift,
  Play,
  Sparkles,
  Layers,
} from 'lucide-react';

export interface ShowcaseBoxItem {
  id: string;
  name: string;
  desc: string;
  specPill: string;
  ctaText: string;
  img: string;
  orderProductId: string;
  categoryHref: string;
  // Pedestal + initial Hero showcase geometry (offset from right showcase stage)
  podiumW: number;
  podiumH: number;
  boxSize: number;
  offsetX: number; // px at 1440 baseline relative to stage center
  offsetY: number; // px at 1440 baseline relative to stage center
  podiumDy: number; // vertical distance from box center down to podium top surface
  tiltDeg: number;
  zIndex: number;
}

/**
 * Exact 4-product composition matching reference screenshot:
 * 1. Brown Gift Box with ribbon -> front lower-left
 * 2. Large Dark Navy Rigid Luxury Box with gold band -> focal centerpiece upper-center/right
 * 3. Gray Hexagonal Packaging Box -> front lower-right
 * 4. Teal Drawer Box with black ribbon handle -> far right, slightly elevated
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
    podiumW: 215,
    podiumH: 34,
    boxSize: 224,
    offsetX: 98,
    offsetY: 56,
    podiumDy: 108,
    tiltDeg: 0,
    zIndex: 43,
  },
  {
    id: 'rigid-box',
    name: 'Rigid Cube Box',
    desc: 'Heavy 1200 GSM greyboard cube with metallic gold foil finishing.',
    specPill: '1200 GSM • Gold Foil',
    ctaText: 'Order Rigid Boxes',
    img: '/images/unboxing/box-rigid.png',
    orderProductId: 'rigid-magnetic-flip-box',
    categoryHref: '/rigid-boxes',
    podiumW: 325,
    podiumH: 76,
    boxSize: 318,
    offsetX: 298,
    offsetY: -66,
    podiumDy: 160,
    tiltDeg: 0,
    zIndex: 41,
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
    podiumW: 196,
    podiumH: 30,
    boxSize: 184,
    offsetX: 394,
    offsetY: 96,
    podiumDy: 69,
    tiltDeg: 0,
    zIndex: 44,
  },
  {
    id: 'sleeve-box',
    name: 'Sweet Gift Box',
    desc: 'Luxury rigid sweet & mithai gift box with satin bow and divided tray.',
    specPill: 'Divided Tray • Gold Foil',
    ctaText: 'Order Sweet Boxes',
    img: '/images/unboxing/box-sleeve.png?v=2',
    orderProductId: 'rigid-two-piece-box',
    categoryHref: '/gift-boxes',
    podiumW: 228,
    podiumH: 52,
    boxSize: 226,
    offsetX: 534,
    offsetY: -10,
    podiumDy: 116,
    tiltDeg: 0,
    zIndex: 42,
  },
];

// Landed card order (left-to-right monotonic lanes so boxes never cross paths mid-scroll)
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

  // DOM Refs for zero-jank 120fps choreography
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const landedHeaderRef = useRef<HTMLDivElement>(null);
  const floatingLogoRef = useRef<HTMLDivElement>(null);
  const logoMetricsRef = useRef<{ w: number; h: number }>({ w: 226, h: 44 });
  const compareCtaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const showcaseStageBackdropRef = useRef<HTMLDivElement>(null);

  const podiumElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const boxElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const hoverValuesRef = useRef<number[]>([0, 0, 0, 0]);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const animFrameIdRef = useRef<number | null>(null);
  const isHeroVisibleRef = useRef(true);
  const mouseScreenRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport, { passive: true });
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseScreenRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    let cachedOffsetTop = 0;
    let cachedTotalScrollable = 1;
    let cachedTopOffset = 64;

    const measureLayout = () => {
      const el = containerRef.current;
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

  // Continuous 60/120fps layout & scroll animation loop
  useEffect(() => {
    let isRunning = true;

    const animate = () => {
      if (!isRunning || !isHeroVisibleRef.current) {
        animFrameIdRef.current = null;
        return;
      }

      const diff = targetProgressRef.current - currentProgressRef.current;
      currentProgressRef.current += diff * 0.14;
      const p = currentProgressRef.current;

      const stageEl = stageRef.current;
      const W = window.innerWidth;
      const H = stageEl ? stageEl.clientHeight : window.innerHeight - (W >= 640 ? 64 : 56);
      const isDesk = W >= 1024;
      const isMob = W < 768;

      // Hero left-content fades out smoothly during first 30% scroll
      const tCopy = clamp(p / 0.30);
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

      // Studio glowing arc + pedestals smoothly fade out as boxes lift off to cards
      const tPodiumFade = clamp(p / 0.24);
      const ePodiumFade = outCubic(tPodiumFade);
      if (showcaseStageBackdropRef.current) {
        const haloX = W >= 768 ? 296 * u : 0;
        const haloY = W >= 768 ? -16 * u : H * 0.18;
        showcaseStageBackdropRef.current.style.opacity = `${1 - ePodiumFade}`;
        showcaseStageBackdropRef.current.style.transform = `translate3d(${haloX}px, ${haloY + ePodiumFade * 24}px, 0) scale(${u})`;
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

      // Floating dark-mode BrandLogo: upper-left above "EST. 1984" at p=0 ->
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
          const leftEdgeX = containerLeft + containerPad;

          const startScale = isDesk ? 1.04 : 0.94;
          const endScale = H < 620 ? 0.8 : isDesk ? 0.9 : 0.84;
          const curLogoScale = lerp(startScale, endScale, eLogo);

          const startCx = leftEdgeX + (logoW * startScale) * 0.5;
          const endCx = W * 0.5;
          const curLogoCx = lerp(startCx, endCx, eLogo);

          const startCy = clamp(H * 0.092, 42, 92);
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

      // Mobile showcase box grid parameters below hero text at p=0
      const mobShowcaseOffsetY = H * 0.255;

      SHOWCASE_BOXES.forEach((box, i) => {
        const boxEl = boxElsRef.current[i];
        const podiumEl = podiumElsRef.current[i];
        const cardEl = cardElsRef.current[i];
        if (!boxEl) return;

        // Visual left-to-right landed slot order
        const slotIdx = LANDED_CARD_ORDER[i];

        const boxDelay = slotIdx * 0.025;
        const tBox = clamp((p - boxDelay) / (0.64 - boxDelay * 0.4));
        const eBox = inOut(tBox);

        // 1. Exact starting (x, y, scale) on pedestals
        let sx: number;
        let sy: number;
        let sScale: number;

        if (W >= 768) {
          sx = box.offsetX * u;
          sy = box.offsetY * u - H * 0.015;
          sScale = (box.boxSize / 230) * u;
        } else {
          // Mobile compact balanced cluster below copy
          const mobOffsetsX = [-108, -14, 52, 114];
          const mobOffsetsY = [26, -24, 34, -4];
          const mobScales = [0.46, 0.64, 0.40, 0.48];
          const mobFit = clamp(W / 390, 0.84, 1.08);
          sx = mobOffsetsX[i] * mobFit;
          sy = mobShowcaseOffsetY + mobOffsetsY[i] * mobFit;
          sScale = mobScales[i] * mobFit;
        }

        // Update matching illuminated pedestal at p=0 -> fades cleanly on scroll
        if (podiumEl) {
          if (W >= 768) {
            const pX = sx;
            const pY = sy + box.podiumDy * u;
            podiumEl.style.opacity = `${1 - ePodiumFade}`;
            podiumEl.style.transform = `translate3d(${pX}px, ${pY + ePodiumFade * 22}px, 0) scale(${u})`;
          } else {
            const mobFit = clamp(W / 390, 0.84, 1.08);
            const pX = sx;
            const pY = sy + box.podiumDy * 0.44 * mobFit;
            podiumEl.style.opacity = `${1 - ePodiumFade}`;
            podiumEl.style.transform = `translate3d(${pX}px, ${pY + ePodiumFade * 14}px, 0) scale(${0.44 * mobFit})`;
          }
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

        // Smooth glide trajectory
        const arcOffset = -Math.sin(Math.PI * tBox) * (isMob ? 18 : 26);
        const parallaxX = mouseScreenRef.current.x * (5 + i * 2) * (1 - eBox);
        const parallaxY = mouseScreenRef.current.y * (4 + i * 1.5) * (1 - eBox);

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
      className="relative h-[235vh] sm:h-[250vh] bg-[#03153B] text-white select-none overflow-clip"
    >
      {/* Sticky Viewport Matching 720–760px Hero Canvas on Desktop */}
      <div
        ref={stageRef}
        className="sticky top-14 sm:top-16 left-0 w-full overflow-hidden flex flex-col justify-between h-[calc(100dvh_-_3.5rem)] sm:h-[calc(100vh_-_4rem)]"
      >
        {/* Deep Cinematic Navy & Bottom-Right Radial Studio Atmosphere */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 73% 56%, rgba(16, 118, 245, 0.36) 0%, rgba(7, 45, 118, 0.28) 42%, rgba(3, 21, 59, 0.96) 80%), linear-gradient(155deg, #021132 0%, #051B47 48%, #03153B 100%)',
          }}
        />

        {/* Subtle Architectural Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(91, 224, 255, 0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(91, 224, 255, 0.55) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
          }}
        />

        {/* Luminous Studio Halo Dome & Thin Glowing Circular Arc Behind Showcase */}
        <div
          ref={showcaseStageBackdropRef}
          className="absolute left-1/2 top-1/2 pointer-events-none will-change-transform"
          style={{ width: '610px', height: '610px', marginLeft: '-305px', marginTop: '-305px' }}
        >
          {/* Large soft blue/cyan ambient spotlight */}
          <div
            className="absolute inset-0 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.30) 0%, rgba(0, 88, 212, 0.22) 48%, transparent 74%)',
            }}
          />
          {/* Crisp thin cyan-blue rim arc */}
          <div
            className="absolute inset-2 rounded-full border border-[#5CE1FF]/35"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.14) 0%, rgba(5, 34, 92, 0.25) 55%, transparent 80%)',
              boxShadow: 'inset 0 1px 24px rgba(92, 225, 255, 0.18), 0 0 36px rgba(14, 165, 233, 0.16)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 38%, transparent 84%)',
              maskImage: 'linear-gradient(to bottom, black 38%, transparent 84%)',
            }}
          />
        </div>

        {/* ------------------------------------------------------------- */}
        {/* ILLUMINATED METALLIC PEDESTALS UNDER THE 4 BOXES              */}
        {/* ------------------------------------------------------------- */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {SHOWCASE_BOXES.map((box, idx) => (
            <div
              key={`podium-${box.id}`}
              ref={(el) => {
                podiumElsRef.current[idx] = el;
              }}
              className="absolute left-1/2 top-1/2 will-change-transform pointer-events-none"
              style={{
                width: `${box.podiumW}px`,
                height: `${box.podiumH + 34}px`,
                marginLeft: `-${box.podiumW / 2}px`,
                marginTop: `-${(box.podiumH + 34) / 2}px`,
                zIndex: box.zIndex - 20,
              }}
            >
              {/* Subtle floor reflection aura below pedestal */}
              <div
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[130%] h-9 rounded-full blur-lg"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(46, 211, 255, 0.42) 0%, rgba(0, 88, 212, 0.18) 55%, transparent 78%)',
                }}
              />
              {/* Cylinder vertical body */}
              <div
                className="absolute left-0 right-0 rounded-b-[50%]"
                style={{
                  top: '16px',
                  height: `${box.podiumH}px`,
                  background:
                    'linear-gradient(90deg, #020D28 0%, #072863 22%, #1354B4 48%, #072A69 76%, #020D28 100%)',
                  boxShadow:
                    'inset 0 -3px 10px rgba(46, 211, 255, 0.35), 0 12px 26px rgba(1, 10, 38, 0.85)',
                  borderBottom: '1px solid rgba(56, 189, 248, 0.32)',
                }}
              />
              {/* Glowing cyan-rimmed elliptical top deck */}
              <div
                className="absolute top-0 left-0 right-0 h-[32px] rounded-[50%]"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 42%, #0D4CA8 0%, #052360 62%, #021136 100%)',
                  border: '1.5px solid rgba(92, 225, 255, 0.88)',
                  boxShadow:
                    '0 0 16px rgba(56, 189, 248, 0.72), inset 0 2px 6px rgba(165, 243, 252, 0.78)',
                }}
              />
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------- */}
        {/* LANDED HEADER (Reveals smoothly when cards glide into view)   */}
        {/* ------------------------------------------------------------- */}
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

        {/* ------------------------------------------------------------- */}
        {/* FLOATING BRAND LOGO (Upper-left at p=0 -> Centered below H2)  */}
        {/* ------------------------------------------------------------- */}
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
                'radial-gradient(ellipse at center, rgba(60, 212, 251, 0.18) 0%, rgba(0, 88, 212, 0.1) 50%, transparent 78%)',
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

        {/* ------------------------------------------------------------- */}
        {/* LEFT HERO CONTENT (Matches Reference Typography & Hierarchy)  */}
        {/* ------------------------------------------------------------- */}
        <div
          ref={heroCopyRef}
          className="relative z-20 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 flex-1 flex flex-col justify-start pt-4 sm:pt-8 md:pt-0 md:justify-center pointer-events-none will-change-transform"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center w-full">
            {/* Left Column (~48% on md/lg desktop, centered on small mobile) */}
            <div className="md:col-span-6 lg:col-span-6 max-w-[540px] mx-auto md:mx-0 pointer-events-auto text-center md:text-left">
              {/* Heritage Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#062356]/75 border border-[#3CD4FB]/35 text-[#3CD4FB] text-[10px] sm:text-[11px] font-extrabold tracking-[0.14em] uppercase mb-3 sm:mb-4 backdrop-blur-md shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3CD4FB] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3CD4FB]" />
                </span>
                <span>EST. 1984 • FACTORY DIRECT</span>
              </div>

              {/* Bold Two-Line Headline with Highlight & Underline */}
              <h1 className="text-[30px] sm:text-[40px] md:text-[34px] lg:text-[42px] xl:text-[56px] 2xl:text-[62px] font-black text-white tracking-[-0.02em] leading-[1.06] mb-3 sm:mb-4 drop-shadow-md">
                Design &amp; Order
                <br />
                Custom{' '}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#5CE1FF] via-[#2AC5FF] to-[#119DFF] bg-clip-text text-transparent">
                    Printed Boxes
                  </span>
                  <svg
                    className="absolute -bottom-1.5 left-0 w-full h-2.5 text-[#3CD4FB] pointer-events-none drop-shadow-[0_0_8px_rgba(60,212,251,0.7)]"
                    viewBox="0 0 240 12"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 8.5C68 2.5 168 2 238 7.5"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              {/* Muted Blue-White 2-Line Description */}
              <p className="text-xs sm:text-[15px] md:text-[14px] lg:text-[15.5px] text-[#C8D8F4] font-medium leading-[1.55] mb-4 sm:mb-5 max-w-[490px] mx-auto md:mx-0">
                Choose your box style, share quantity &amp; size, and confirm your order directly on WhatsApp. No middleman markup.
              </p>

              {/* Feature Pills */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-2.5 mb-5 sm:mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/80 backdrop-blur-md border border-[#2C64B8]/55 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap">
                  <Package className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>From 25 Boxes</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/80 backdrop-blur-md border border-[#2C64B8]/55 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap">
                  <Zap className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>5–7 Days Delivery</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#072052]/80 backdrop-blur-md border border-[#2C64B8]/55 text-[11px] sm:text-xs font-semibold text-[#E2EEFF] whitespace-nowrap">
                  <Gift className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>Free CAD DieLine</span>
                </div>
              </div>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Link
                  href="/order"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#32D2FF] hover:bg-[#5BE0FF] text-[#021236] font-extrabold text-xs sm:text-sm transition-all shadow-[0_0_26px_rgba(50,210,255,0.45)] hover:shadow-[0_0_36px_rgba(50,210,255,0.65)] active:scale-98 whitespace-nowrap shrink-0"
                >
                  <span>Start Your Order</span>
                  <ArrowRight className="w-4 h-4 text-[#021236] shrink-0" />
                </Link>

                <button
                  type="button"
                  onClick={scrollToAllBoxes}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#132954]/80 hover:bg-[#1C386E]/90 backdrop-blur-md text-white border border-white/25 font-bold text-xs sm:text-sm transition shadow-sm whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 fill-white text-white shrink-0" />
                  <span>Browse Designs &amp; Boxes</span>
                </button>
              </div>

              {/* Divider + Trust Row */}
              <div className="mt-5 sm:mt-6 pt-3.5 border-t border-white/15 max-w-[460px] mx-auto md:mx-0 flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-[11px] sm:text-xs text-slate-300">
                <div className="flex items-center gap-1 text-[#32D2FF]">
                  <span className="tracking-wider">★★★★★</span>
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
            </div>

            {/* Right 50% reserved visually for the 4 pedestal boxes */}
            <div className="hidden md:block md:col-span-6 lg:col-span-6 h-full pointer-events-none" />
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* 4 LANDING CARDS (Slide upward cleanly beneath the 4 boxes)    */}
        {/* ------------------------------------------------------------- */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {boxes.map((prod, idx) => {
            const isHovered = hoveredCardIdx === idx;
            return (
              <div
                key={prod.id}
                ref={(el) => {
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
                className={`absolute left-1/2 top-0 w-[176px] sm:w-[172px] md:w-[220px] lg:w-[265px] -ml-[88px] sm:-ml-[86px] md:-ml-[110px] lg:-ml-[132px] bg-white text-[#041238] rounded-[20px] sm:rounded-[24px] overflow-hidden shadow-[0_12px_30px_-8px_rgba(0,10,69,0.45)] flex flex-col justify-between will-change-transform opacity-0 pointer-events-none transition-[border-color,box-shadow] duration-200 border ${isHovered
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
                      {prod.specPill}
                    </div>
                    <h3 className="font-extrabold text-[13px] sm:text-base lg:text-lg text-[#041238] tracking-tight leading-tight">
                      {prod.name}
                    </h3>
                    <div className="mt-1 sm:mt-1.5">
                      <p className="text-[10px] sm:text-[11px] text-slate-500 leading-[1.3] sm:leading-snug line-clamp-2 overflow-hidden font-medium">
                        {prod.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5 sm:pt-2 space-y-1 sm:space-y-2">
                    <Link
                      href={`/order?productId=${encodeURIComponent(prod.orderProductId)}`}
                      className="w-full py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-[11px] sm:text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span className="sm:hidden">Order Now</span>
                      <span className="hidden sm:inline truncate">{prod.ctaText}</span>
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#3CD4FB] shrink-0" />
                    </Link>

                    <Link
                      href={prod.categoryHref}
                      className="block text-[10px] sm:text-[11px] font-semibold text-[#0058D4] hover:text-[#0039A2] underline underline-offset-2 transition whitespace-nowrap"
                    >
                      <span className="sm:hidden">Explore Details</span>
                      <span className="hidden sm:inline">Explore Style Details</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ------------------------------------------------------------- */}
        {/* 4 TRANSPARENT HD BOXES (On Pedestals -> Land on 4 Cards)      */}
        {/* ------------------------------------------------------------- */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {boxes.map((box, idx) => (
            <div
              key={box.id}
              ref={(el) => {
                boxElsRef.current[idx] = el;
              }}
              className="absolute left-1/2 top-1/2 w-[230px] h-[230px] -ml-[115px] -mt-[115px] will-change-transform pointer-events-none select-none"
            >
              {/* Soft contact shadow directly underneath box */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[68%] h-4 rounded-full bg-[#00051E]/65 blur-[7px]" />
              {/* Subtle cyan-blue rim lighting vignette matching navy studio */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={box.img}
                alt={box.name}
                loading="eager"
                draggable={false}
                className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_14px_20px_rgba(0,6,34,0.68)]"
              />
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------- */}
        {/* LANDED BOTTOM ACTION ("Compare all box styles" pill)          */}
        {/* ------------------------------------------------------------- */}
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

        {/* ------------------------------------------------------------- */}
        {/* SCROLL-TO-EXPLORE PILL CENTERED NEAR BOTTOM                   */}
        {/* ------------------------------------------------------------- */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-16 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex justify-center"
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
