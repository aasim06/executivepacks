'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import {
  ChevronDown,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  UtensilsCrossed,
  Cake,
  Gift,
  Package,
  Crown,
  Gem,
  Droplet,
  ShoppingBag,
  Shirt,
  Mail,
  Truck,
  Layers,
  HeartPulse,
  Cpu,
  Sparkle,
  Grid,
  Archive,
  Shapes,
  Box,
  Eye,
  BookOpen,
  Newspaper,
  Tag,
  Heart,
  CreditCard,
  FileText,
  BadgeCheck,
  CheckCircle2
} from 'lucide-react';

// ==========================================
// 1. CUSTOM PACKAGING MENU DATA
// Top 6: EP Studio Originals | Below: 25 Industry Reference Collections
// ==========================================
const CUSTOM_PACKAGING_ITEMS = [
  {
    name: 'Bakery Boxes',
    href: '/bakery-boxes',
    icon: Cake,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
  {
    name: 'Carry Bags',
    href: '/carry-bags',
    icon: ShoppingBag,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
  {
    name: 'Electronics Boxes',
    href: '/electronics-packaging',
    icon: Cpu,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
  {
    name: 'Hanger Boxes',
    href: '/hanger-boxes',
    icon: Tag,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
  {
    name: 'Medicine & Pharma',
    href: '/pharma-packaging',
    icon: HeartPulse,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
  {
    name: 'Rigid Boxes',
    href: '/rigid-boxes',
    icon: Package,
    isFeatured: true,
    badgeText: 'EP Studio',
  },
];

const INDUSTRY_PACKAGING_MENU_ITEMS = [
  { name: 'Apparel', href: '/apparel-boxes', icon: Shirt },
  { name: 'Bakery & Cake', href: '/bakery-cake-packaging', icon: Cake },
  { name: 'Beverage', href: '/beverage-packaging', icon: Droplet },
  { name: 'Candle', href: '/candle-packaging', icon: Sparkle },
  { name: 'Candy & Sweets', href: '/candy-packaging', icon: Sparkles },
  { name: 'Cannabis', href: '/cannabis-packaging', icon: Layers },
  { name: 'Chocolate', href: '/chocolate-packaging', icon: Heart },
  { name: 'Coffee', href: '/coffee-packaging', icon: Archive },
  { name: 'Cosmetics', href: '/cosmetic-boxes', icon: Sparkles },
  { name: 'E-Commerce', href: '/ecommerce-packaging', icon: Mail },
  { name: 'Electronics', href: '/electronics-industry-boxes', icon: Cpu },
  { name: 'Food', href: '/food-packaging', icon: UtensilsCrossed },
  { name: 'Gift', href: '/gift-boxes', icon: Gift },
  { name: 'Jewelry', href: '/jewellery-packaging', icon: Gem },
  { name: 'Pets', href: '/pet-packaging', icon: Heart },
  { name: 'Pharmaceutical', href: '/pharma-industry-boxes', icon: HeartPulse },
  { name: 'Presentation', href: '/presentation-packaging', icon: Crown },
  { name: 'Restaurant', href: '/restaurant-packaging', icon: UtensilsCrossed },
  { name: 'Retail', href: '/retail-boxes', icon: ShoppingBag },
  { name: 'Soap', href: '/soap-packaging', icon: Sparkle },
  { name: 'Tea', href: '/tea-packaging', icon: Archive },
  { name: 'Toy', href: '/toy-packaging', icon: Shapes },
  { name: 'Window', href: '/window-packaging', icon: Eye },
];

// ==========================================
// 2. BOX BY STYLE MENU DATA (Image 2)
// (Excluding CD Covers Packaging as marked with red ❌)
// ==========================================
const BOX_BY_STYLE_ITEMS = [
  {
    name: 'Custom Gable Packaging',
    href: '/custom-gable-packaging',
    desc: 'Handle-top takeout, bakery & gift carrier',
    icon: Archive,
  },
  {
    name: 'Bottom Closure',
    href: '/bottom-closure-boxes',
    desc: 'Auto-lock bottom & 1-2-3 snap bottom security cartons',
    icon: Box,
  },
  {
    name: 'Figure & Pattern Packaging',
    href: '/figure-and-pattern-packaging',
    desc: 'Custom geometric cuts, pyramid, pillow & sleeve shapes',
    icon: Shapes,
  },
  {
    name: 'Fold & Assemble Packaging',
    href: '/fold-and-assemble-packaging',
    desc: 'Roll-end tuck front, flat-packed assembly boxes',
    icon: Layers,
  },
  {
    name: 'Rectangular Boxes',
    href: '/rectangular-boxes',
    desc: 'Standard straight-tuck & reverse-tuck product cartons',
    icon: Box,
  },
  {
    name: 'Showcase Exhibit Packaging',
    href: '/showcase-exhibit',
    desc: 'Die-cut clear display windows & counter POP stands',
    icon: Eye,
  },
  {
    name: 'Top Closure Packaging',
    href: '/top-closure-packaging',
    desc: 'Friction-fit lid, flip-top & roll-over magnetic flaps',
    icon: Package,
  },
  {
    name: 'Custom Mailer Packaging',
    href: '/custom-mailer-packaging',
    desc: 'Heavy-duty corrugated e-commerce subscription box',
    icon: Mail,
  },
];

// ==========================================
// 3. CUSTOM PRINTING MENU DATA (Image 3)
// (Includes client's handwritten list + Stickers and Labels.
//  Excludes Custom Mylar Bags ❌ & Custom Printed Papers ❌)
// ==========================================
const CUSTOM_PRINTING_ITEMS = [
  {
    name: 'Albums',
    href: '/albums',
    desc: 'Hardcover photo books, portfolio & presentation binders',
    icon: BookOpen,
  },
  {
    name: 'Magazine Fashion',
    href: '/magazine-fashion',
    desc: 'Saddle-stitched & perfect-bound fashion catalogues & lookbooks',
    icon: Newspaper,
  },
  {
    name: 'Inlays & Inserts',
    href: '/inlays-inserts',
    desc: 'Custom die-cut cardboard & high-density EVA foam inlays',
    icon: Grid,
  },
  {
    name: 'Tag Cards',
    href: '/tag-cards',
    desc: 'Apparel hang tags, merchandise header cards & custom garment tags',
    icon: Tag,
  },
  {
    name: 'Wedding Cards',
    href: '/wedding-cards',
    desc: 'Luxury foil-stamped, embossed & laser-cut wedding suites',
    icon: Heart,
  },
  {
    name: 'Visiting Cards',
    href: '/visiting-cards',
    desc: 'Premium business cards, velvet touch lamination & raised foil',
    icon: CreditCard,
  },
  {
    name: 'Letterhead & Stationery',
    href: '/letterhead-stationery',
    desc: 'Corporate B2B letterheads, envelopes, folders & invoices',
    icon: FileText,
  },
  {
    name: 'Stickers and Labels',
    href: '/stickers-and-labels',
    desc: 'Waterproof vinyl roll labels, die-cut decals & product seals',
    icon: BadgeCheck,
  },
];

// ==========================================
// 4. PACKAGING MATERIALS MENU DATA
// ==========================================
const PACKAGING_MATERIALS_ITEMS = [
  {
    name: 'Recycled Eco Kraft Board',
    href: '/kraft-packaging',
    desc: '100% Recyclable virgin brown unbleached kraft paperboard',
    icon: Layers,
    badge: '100% Eco',
  },
  {
    name: 'Corrugated Fluting',
    href: '/corrugated-packaging',
    desc: 'Single-wall E/B Flute & heavy-duty 5-ply double-wall cartons',
    icon: Package,
    badge: 'High Strength',
  },
  {
    name: 'Rigid Setup Greyboard',
    href: '/rigid-boxes',
    desc: '1.5mm - 3.0mm luxury dense chipboard for rigid setup boxes',
    icon: Box,
    badge: 'Luxury Grade',
  },
  {
    name: 'Bleached Virgin SBS Board',
    href: '/cosmetic-boxes',
    desc: 'Ultra-white coated ivory board for high-fidelity color printing',
    icon: Sparkles,
    badge: 'Vivid Print',
  },
  {
    name: 'Metallic Hot Foil & Foilboard',
    href: '/metalized-boxes',
    desc: 'Reflective gold, silver, copper & holographic hot stamp foil',
    icon: Crown,
    badge: 'Metallic',
  },
  {
    name: 'Clear Window PVC / PET Film',
    href: '/showcase-exhibit',
    desc: 'Food-grade high-clarity transparent product display film',
    icon: Eye,
    badge: 'Clarity',
  },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'packaging' | 'style' | 'printing' | 'materials' | null>(null);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<'packaging' | 'style' | 'printing' | 'materials' | null>(null);

  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (name: 'packaging' | 'style' | 'printing' | 'materials') => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(name);
    // Instant Route Prefetch on Hover for 0ms Click Transitions
    try {
      if (name === 'packaging') {
        CUSTOM_PACKAGING_ITEMS.forEach(it => router.prefetch(it.href));
        INDUSTRY_PACKAGING_MENU_ITEMS.forEach(it => router.prefetch(it.href));
      } else if (name === 'style') {
        BOX_BY_STYLE_ITEMS.forEach(it => router.prefetch(it.href));
      } else if (name === 'printing') {
        CUSTOM_PRINTING_ITEMS.forEach(it => router.prefetch(it.href));
      } else if (name === 'materials') {
        PACKAGING_MATERIALS_ITEMS.forEach(it => router.prefetch(it.href));
      }
    } catch { }
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 180);
  };

  const handleClose = () => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  // Close dropdown on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="w-full bg-[#000A45] text-slate-200 text-[10px] sm:text-[11px] py-1.5 px-3 text-center font-semibold border-b border-[#011C6B] tracking-wide overflow-hidden">
        <div className="max-w-[1440px] mx-auto sm:px-5 lg:px-11 xl:px-16 flex items-center justify-between min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 mx-auto sm:mx-0 min-w-0 max-w-full truncate">
            <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#3CD4FB] animate-pulse shrink-0"></span>
            <span className="truncate">
              From Impact to Intact • 42 Yrs Excellence • No MOQ Limit • Pakistan Nationwide Delivery
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3.5 text-slate-300/85 font-medium shrink-0">
            <span>FSC® Certified</span>
            <span>•</span>
            <span>ISO 9001:2015</span>
            <span>•</span>
            <Link href="/dieline-studio" className="text-[#3CD4FB] hover:underline font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Free CAD DieLine Studio
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sleek Navigation Header */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_4px_24px_rgba(1,16,58,0.06)] transition-all">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 xl:px-6 2xl:px-12 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3 2xl:gap-4 relative min-w-0">

          {/* Logo */}
          <Link href="/" className="hover:opacity-95 transition min-w-0 sm:shrink-0" title="Executive Packs Home">
            <BrandLogo variant="light" size="md" badgeText="B2B" showTaglineLines compactOnMobile />
          </Link>

          {/* Desktop Navigation Links with Working URLs */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1.5 text-[11px] 2xl:text-[12px] tracking-normal 2xl:tracking-wide font-bold text-slate-700">

            {/* HOME */}
            <Link
              href="/"
              className={`relative px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition whitespace-nowrap uppercase ${
                isHome
                  ? 'text-[#0039A2]'
                  : 'hover:text-[#0058D4] hover:bg-[#EEF4FF]'
              }`}
            >
              <span>Home</span>
              {isHome && (
                <span
                  aria-hidden="true"
                  className="absolute left-1.5 right-1.5 2xl:left-2.5 2xl:right-2.5 -bottom-[11px] h-[2.5px] rounded-full bg-gradient-to-r from-[#0058D4] to-[#3CD4FB]"
                />
              )}
            </Link>

            {/* 1. CUSTOM PACKAGING (Mega Menu) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('packaging')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'packaging' ? null : 'packaging')}
                className={`px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap uppercase ${activeDropdown === 'packaging' ? 'text-[#0039A2] bg-[#E6F4FF]' : 'hover:text-[#0058D4] hover:bg-[#EEF4FF]'
                  }`}
              >
                <span>Custom Packaging</span>
                <ChevronDown className={`w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-500 transition-transform duration-200 ${activeDropdown === 'packaging' ? 'rotate-180 text-[#0058D4]' : ''
                  }`} />
              </button>

              {/* Mega Dropdown Panel */}
              {activeDropdown === 'packaging' && (
                <div
                  className="absolute top-full left-[-210px] xl:left-1/2 xl:-translate-x-1/2 pt-2 z-50 w-[840px] max-w-[calc(100vw-2rem)]"
                  onMouseEnter={() => handleMouseEnter('packaging')}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="bg-white rounded-3xl shadow-2xl shadow-[#001C6B]/10 border border-slate-200 p-6 overflow-hidden animate-fade-in">

                    {/* Header inside Mega Dropdown */}
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#E6F4FF] text-[#0039A2] uppercase border border-[#99D6FF]">
                            B2B Wholesale
                          </span>
                          <h3 className="text-sm font-extrabold text-[#041238] uppercase tracking-wider">
                            OUR PACKAGING YOUR BRANDING
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          High-impact bespoke packaging boxes custom manufactured for your industry.
                        </p>
                      </div>

                      <Link
                        href="/custom-printed-boxes"
                        onClick={handleClose}
                        className="text-xs font-bold text-[#0058D4] hover:text-[#0039A2] inline-flex items-center gap-1 group whitespace-nowrap shrink-0"
                      >
                        <span>View All 280+ Styles</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition shrink-0" />
                      </Link>
                    </div>

                    <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-4">
                      {/* Group A: Executive Packs Branded Studio Originals */}
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0039A2] mb-2">
                          Executive Packs Studio Originals (Our Signature Photos)
                        </p>
                        <div className="grid grid-cols-3 gap-x-3 gap-y-2">
                          {CUSTOM_PACKAGING_ITEMS.map((item, idx) => {
                            const IconComponent = item.icon;
                            return (
                              <Link
                                key={idx}
                                href={item.href}
                                onClick={handleClose}
                                className="flex items-center justify-between p-2 rounded-xl transition group bg-[#EEF6FF]/85 hover:bg-[#DCEBFF] border border-[#BAE6FD]"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-[#0058D4] text-white shadow-xs">
                                    <IconComponent className="w-3.5 h-3.5" />
                                  </div>
                                  <span className="text-[12px] font-bold truncate text-[#041238] group-hover:text-[#0039A2]">
                                    {item.name}
                                  </span>
                                </div>
                                <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-[#D7F0FE] text-[#0039A2] shrink-0 ml-1">
                                  {item.badgeText}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      {/* Group B: 23 Industry Packaging Reference Styles */}
                      <div className="pt-3 border-t border-slate-100">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                          Shop by Industry (23 Custom Packaging Sectors)
                        </p>
                        <div className="grid grid-cols-3 gap-x-3 gap-y-1.5">
                          {INDUSTRY_PACKAGING_MENU_ITEMS.map((item, idx) => {
                            const IconComponent = item.icon;
                            return (
                              <Link
                                key={idx}
                                href={item.href}
                                onClick={handleClose}
                                className="flex items-center gap-2.5 p-1.5 rounded-xl transition group hover:bg-[#EEF4FF] border border-transparent hover:border-[#BAE6FD]"
                              >
                                <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 bg-slate-100 text-slate-600 group-hover:bg-[#0039A2] group-hover:text-white transition">
                                  <IconComponent className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-[12px] font-semibold truncate text-slate-700 group-hover:text-[#041238]">
                                  {item.name}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Prompt */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Pre-production physical sample box available with fast delivery.</span>
                      </div>
                      <Link
                        href="/order"
                        onClick={handleClose}
                        className="font-bold text-[#0058D4] hover:underline whitespace-nowrap shrink-0"
                      >
                        Direct Factory Order &rarr;
                      </Link>
                    </div>

                  </div>
                </div>
              )}
            </div>

            {/* 2. BOX BY STYLE (Dropdown) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('style')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'style' ? null : 'style')}
                className={`px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap uppercase ${activeDropdown === 'style' ? 'text-[#0039A2] bg-[#E6F4FF]' : 'hover:text-[#0058D4] hover:bg-[#EEF4FF]'
                  }`}
              >
                <span>Box By Style</span>
                <ChevronDown className={`w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-500 transition-transform duration-200 ${activeDropdown === 'style' ? 'rotate-180 text-[#0058D4]' : ''
                  }`} />
              </button>

              {/* Box By Style Dropdown Panel */}
              {activeDropdown === 'style' && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 w-[680px] max-w-[calc(100vw-2rem)]"
                  onMouseEnter={() => handleMouseEnter('style')}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="bg-white rounded-3xl shadow-2xl shadow-[#001C6B]/10 border border-slate-200 p-6 overflow-hidden animate-fade-in">
                    <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-extrabold text-[#041238] uppercase tracking-wider">
                          Structural Box Styles & Dielines
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Tailor folding mechanisms, closures, and structural rigidity for your products.
                        </p>
                      </div>
                      <Link
                        href="/dieline-studio"
                        onClick={handleClose}
                        className="text-[10px] font-mono text-[#0058D4] hover:text-[#011C6B] bg-[#E6F4FF] hover:bg-[#DBEAFE] px-2.5 py-1 rounded font-bold transition whitespace-nowrap shrink-0"
                      >
                        LIVE CAD DIELINE (MM) &rarr;
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {BOX_BY_STYLE_ITEMS.map((item, idx) => {
                        const IconComponent = item.icon;
                        return (
                          <Link
                            key={idx}
                            href={item.href}
                            onClick={handleClose}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#EEF6FF] border border-slate-100 hover:border-[#93C5FD] transition group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#0058D4] group-hover:text-white text-slate-700 flex items-center justify-center shrink-0 transition">
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#041238] group-hover:text-[#0039A2]">
                                {item.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. PACKAGING MATERIALS (Dropdown) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('materials')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'materials' ? null : 'materials')}
                className={`px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap uppercase ${activeDropdown === 'materials' ? 'text-[#0039A2] bg-[#E6F4FF]' : 'hover:text-[#0058D4] hover:bg-[#EEF4FF]'
                  }`}
              >
                <span>Packaging Materials</span>
                <ChevronDown className={`w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-500 transition-transform duration-200 ${activeDropdown === 'materials' ? 'rotate-180 text-[#0058D4]' : ''
                  }`} />
              </button>

              {/* Packaging Materials Dropdown Panel */}
              {activeDropdown === 'materials' && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 w-[640px] max-w-[calc(100vw-2rem)]"
                  onMouseEnter={() => handleMouseEnter('materials')}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="bg-white rounded-3xl shadow-2xl shadow-[#001C6B]/10 border border-slate-200 p-6 overflow-hidden animate-fade-in">
                    <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-extrabold text-[#041238] uppercase tracking-wider">
                          FSC-Certified Board Grades & Finishes
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Virgin, recycled, and luxury cardstock materials engineered for weight and protection.
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">100% ECO</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {PACKAGING_MATERIALS_ITEMS.map((item, idx) => {
                        const IconComponent = item.icon;
                        return (
                          <Link
                            key={idx}
                            href={item.href}
                            onClick={handleClose}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#EEF6FF] border border-slate-100 hover:border-[#93C5FD] transition group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#0058D4] group-hover:text-white text-slate-700 flex items-center justify-center shrink-0 transition">
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <h4 className="text-xs font-bold text-[#041238] group-hover:text-[#0039A2]">
                                  {item.name}
                                </h4>
                                <span className="text-[8px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. CUSTOM PRINTING (Dropdown - Image 3) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('printing')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'printing' ? null : 'printing')}
                className={`px-1.5 2xl:px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap uppercase ${activeDropdown === 'printing' ? 'text-[#0039A2] bg-[#E6F4FF]' : 'hover:text-[#0058D4] hover:bg-[#EEF4FF]'
                  }`}
              >
                <span>Custom Printing</span>
                <ChevronDown className={`w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-500 transition-transform duration-200 ${activeDropdown === 'printing' ? 'rotate-180 text-[#0058D4]' : ''
                  }`} />
              </button>

              {/* Custom Printing Dropdown Panel */}
              {activeDropdown === 'printing' && (
                <div
                  className="absolute top-full right-0 pt-2 z-50 w-[680px] max-w-[calc(100vw-2rem)]"
                  onMouseEnter={() => handleMouseEnter('printing')}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="bg-white rounded-3xl shadow-2xl shadow-[#001C6B]/10 border border-slate-200 p-6 overflow-hidden animate-fade-in">
                    <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#E6F4FF] text-[#0039A2] uppercase border border-[#99D6FF]">
                            Digital Printing
                          </span>
                          <h3 className="text-xs font-extrabold text-[#041238] uppercase tracking-wider">
                            Commercial & Custom Printing
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          High-resolution digital Indigo & Heidelberg CMYK offset commercial printing.
                        </p>
                      </div>
                      <Link
                        href="/get-a-quote"
                        onClick={handleClose}
                        className="text-xs font-bold text-[#0058D4] hover:text-[#0039A2] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <span>Print Quote &rarr;</span>
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {CUSTOM_PRINTING_ITEMS.map((item, idx) => {
                        const IconComponent = item.icon;
                        return (
                          <Link
                            key={idx}
                            href={item.href}
                            onClick={handleClose}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#EEF6FF] border border-slate-100 hover:border-[#93C5FD] transition group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#0058D4] group-hover:text-white text-slate-700 flex items-center justify-center shrink-0 transition">
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#041238] group-hover:text-[#0039A2]">
                                {item.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. BLOGS */}
            <Link
              href="/blogs"
              className="px-1.5 2xl:px-2.5 py-1.5 rounded-lg hover:text-[#0058D4] hover:bg-[#EEF4FF] transition whitespace-nowrap uppercase"
            >
              Blogs
            </Link>

          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-1 sm:gap-2 2xl:gap-2.5 shrink-0">
            <Link
              href="/get-a-quote"
              className="hidden md:inline-flex items-center gap-1 sm:gap-1.5 px-3 2xl:px-4 py-1.5 sm:py-2 rounded-full bg-[#EEF4FF] hover:bg-[#DCEBFF] text-[#0039A2] border border-[#99D6FF] font-bold text-[11px] 2xl:text-xs transition whitespace-nowrap"
            >
              <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0058D4] shrink-0" />
              <span>Free Quote</span>
            </Link>

            <Link
              href="/order"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 2xl:px-5 py-1.5 sm:py-2 rounded-full bg-[#011C6B] text-white font-bold text-[10.5px] sm:text-[11px] 2xl:text-xs hover:bg-[#0058D4] transition shadow-sm whitespace-nowrap"
            >
              <Package className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#3CD4FB] shrink-0" />
              <span>Place Order</span>
            </Link>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 sm:p-2 rounded-lg text-slate-700 hover:bg-[#EEF4FF] transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Accordion Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#F5F8FF] border-b border-slate-200 px-4 pt-3 pb-6 space-y-2 text-sm font-bold shadow-xl animate-fade-in max-h-[82vh] overflow-y-auto">

            {/* Home Link */}
            <Link
              href="/"
              onClick={handleClose}
              className="block px-3 py-2 rounded-xl text-[#041238] hover:bg-[#E6F4FF] hover:text-[#0039A2] transition"
            >
              Home
            </Link>

            {/* Accordion 1: Custom Packaging */}
            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpandedSection(mobileExpandedSection === 'packaging' ? null : 'packaging')}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-extrabold text-[#041238] hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#0058D4]" />
                  <span>CUSTOM PACKAGING ({CUSTOM_PACKAGING_ITEMS.length + INDUSTRY_PACKAGING_MENU_ITEMS.length})</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${mobileExpandedSection === 'packaging' ? 'rotate-180' : ''
                  }`} />
              </button>

              {mobileExpandedSection === 'packaging' && (
                <div className="p-2 border-t border-slate-100 bg-slate-50/70 space-y-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0039A2] px-2 pt-1">
                    EP Studio Originals
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {CUSTOM_PACKAGING_ITEMS.map((item, idx) => {
                      const IconComponent = item.icon;
                      return (
                        <Link
                          key={idx}
                          href={item.href}
                          onClick={handleClose}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 transition"
                        >
                          <div className="flex items-center gap-2">
                            <IconComponent className="w-3.5 h-3.5 text-[#0058D4]" />
                            <span>{item.name}</span>
                          </div>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#E6F4FF] text-[#0039A2]">
                            {item.badgeText}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-2 pt-1 border-t border-slate-200">
                    23 Industry Styles
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {INDUSTRY_PACKAGING_MENU_ITEMS.map((item, idx) => {
                      const IconComponent = item.icon;
                      return (
                        <Link
                          key={idx}
                          href={item.href}
                          onClick={handleClose}
                          className="flex items-center gap-2 p-2 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 transition"
                        >
                          <IconComponent className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 2: Box By Style */}
            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpandedSection(mobileExpandedSection === 'style' ? null : 'style')}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-extrabold text-[#041238] hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-[#0058D4]" />
                  <span>BOX BY STYLE (8)</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${mobileExpandedSection === 'style' ? 'rotate-180' : ''
                  }`} />
              </button>

              {mobileExpandedSection === 'style' && (
                <div className="p-2 border-t border-slate-100 bg-slate-50/70 grid grid-cols-1 gap-1">
                  {BOX_BY_STYLE_ITEMS.map((item, idx) => {
                    const IconComponent = item.icon;
                    return (
                      <Link
                        key={idx}
                        href={item.href}
                        onClick={handleClose}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 transition"
                      >
                        <IconComponent className="w-3.5 h-3.5 text-slate-500" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Accordion 3: Custom Printing */}
            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpandedSection(mobileExpandedSection === 'printing' ? null : 'printing')}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-extrabold text-[#041238] hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0058D4]" />
                  <span>CUSTOM PRINTING (8)</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${mobileExpandedSection === 'printing' ? 'rotate-180' : ''
                  }`} />
              </button>

              {mobileExpandedSection === 'printing' && (
                <div className="p-2 border-t border-slate-100 bg-slate-50/70 grid grid-cols-1 gap-1">
                  {CUSTOM_PRINTING_ITEMS.map((item, idx) => {
                    const IconComponent = item.icon;
                    return (
                      <Link
                        key={idx}
                        href={item.href}
                        onClick={handleClose}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 transition"
                      >
                        <IconComponent className="w-3.5 h-3.5 text-slate-500" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Accordion 4: Packaging Materials */}
            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpandedSection(mobileExpandedSection === 'materials' ? null : 'materials')}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-extrabold text-[#041238] hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#0058D4]" />
                  <span>PACKAGING MATERIALS (6)</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${mobileExpandedSection === 'materials' ? 'rotate-180' : ''
                  }`} />
              </button>

              {mobileExpandedSection === 'materials' && (
                <div className="p-2 border-t border-slate-100 bg-slate-50/70 grid grid-cols-1 gap-1">
                  {PACKAGING_MATERIALS_ITEMS.map((item, idx) => {
                    const IconComponent = item.icon;
                    return (
                      <Link
                        key={idx}
                        href={item.href}
                        onClick={handleClose}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/70 text-xs font-semibold text-slate-700"
                      >
                        <div className="flex items-center gap-2">
                          <IconComponent className="w-3.5 h-3.5 text-slate-500" />
                          <span>{item.name}</span>
                        </div>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {item.badge}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Direct Links */}
            <Link
              href="/dieline-studio"
              onClick={handleClose}
              className="block px-3 py-2 rounded-xl text-[#0039A2] bg-[#EFF6FF] border border-[#BFDBFE] font-bold transition"
            >
              Live CAD DieLine Studio (mm Drawing)
            </Link>

            <Link
              href="/blogs"
              onClick={handleClose}
              className="block px-3 py-2 rounded-xl text-[#041238] hover:bg-[#E6F4FF] hover:text-[#0039A2] transition"
            >
              Packaging Blogs & Guides
            </Link>

            <Link
              href="/about"
              onClick={handleClose}
              className="block px-3 py-2 rounded-xl text-[#041238] hover:bg-[#E6F4FF] hover:text-[#0039A2] transition"
            >
              About Us (42 Years of Excellence)
            </Link>

            <Link
              href="/contact"
              onClick={handleClose}
              className="block px-3 py-2 rounded-xl text-[#0039A2] bg-[#EBF4FF] hover:bg-[#D6E8FF] font-bold transition"
            >
              Contact & Google Map Location
            </Link>

            <Link
              href="/get-a-quote"
              onClick={handleClose}
              className="block px-3 py-2.5 rounded-xl text-[#0039A2] bg-[#DDF2FE] hover:bg-[#C6E9FD] font-extrabold transition text-center border border-[#7DD3FC] shadow-xs"
            >
              Request Custom Quote (Online Studio) &rarr;
            </Link>

            <div className="pt-2 border-t border-slate-200">
              <Link
                href="/order"
                onClick={handleClose}
                className="w-full py-3 px-4 rounded-full bg-[#011C6B] hover:bg-[#0039A2] text-white text-xs font-bold text-center block shadow-sm transition whitespace-nowrap"
              >
                Order Physical Sample Kit
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
