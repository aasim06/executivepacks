'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  Building2,
  MapPin,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Fatima Malik',
    role: 'Founder',
    company: 'Bloom Skincare',
    location: 'Karachi',
    avatar: 'FM',
    avatarClass: 'bg-sky-100 text-[#0039A2] border-sky-200',
    stars: 5,
    badge: 'Cosmetic Packaging Client',
    quote:
      'Executive Packs transformed our brand identity. The magnetic flip boxes they made for our serums feel genuinely luxurious — customers actually comment on the unboxing experience. Turn-around was 5 days, which is incredible for custom print work.',
    tags: ['Magnetic Boxes', 'Spot UV Finish', '500 Units'],
  },
  {
    id: 2,
    name: 'Ahmed Raza',
    role: 'Operations Manager',
    company: 'FoodExpress PK',
    location: 'Lahore',
    avatar: 'AR',
    avatarClass: 'bg-blue-100 text-[#0039A2] border-blue-200',
    stars: 5,
    badge: 'Food & Retail Client',
    quote:
      'We order over 20,000 burger and sandwich boxes monthly. Executive Packs consistently delivers on quality and schedule. The food-grade coating on their boxes is certified and the print never bleeds — something our last vendor could never guarantee.',
    tags: ['Food-Grade Boxes', 'Monthly Bulk Order', 'CMYK Print'],
  },
  {
    id: 3,
    name: 'Zara Khan',
    role: 'Co-Founder',
    company: 'Oud & Attar Studio',
    location: 'Islamabad',
    avatar: 'ZK',
    avatarClass: 'bg-indigo-100 text-[#011C6B] border-indigo-200',
    stars: 5,
    badge: 'Luxury Gifting Client',
    quote:
      'We launched a limited Eid collection and needed 300 premium rigid gift boxes in 6 days. Most vendors said impossible. Executive Packs not only delivered on time but added metallic foil stamping that looked better than our original design spec.',
    tags: ['Rigid Gift Boxes', 'Foil Stamp', 'Rush Order'],
  },
  {
    id: 4,
    name: 'Bilal Siddiqui',
    role: 'CEO',
    company: 'TechDrop PK',
    location: 'Karachi',
    avatar: 'BS',
    avatarClass: 'bg-cyan-100 text-[#0039A2] border-cyan-200',
    stars: 5,
    badge: 'E-Commerce Mailers Client',
    quote:
      'As an online store with 1,500+ monthly orders, packaging integrity is everything. We switched to Executive Packs corrugated mailer boxes 8 months ago — zero damage reports since then. The B-flute construction is genuinely crush-proof.',
    tags: ['Mailer Boxes', 'B-Flute Corrugated', '1,500+ Orders/Mo'],
  },
  {
    id: 5,
    name: 'Hina Tariq',
    role: 'Brand Manager',
    company: 'Casa Living',
    location: 'Lahore',
    avatar: 'HT',
    avatarClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    stars: 5,
    badge: 'Home & Kitchen Client',
    quote:
      'Casa Living uses Executive Packs for all our candle and home décor packaging. The eco-kraft boxes with matte lamination give our brand a premium yet sustainable feel. Our retail partners in Dubai also love the finish quality.',
    tags: ['Kraft Eco Boxes', 'Matte Lamination', 'Export Quality'],
  },
  {
    id: 6,
    name: 'Usman Ghani',
    role: 'Procurement Head',
    company: 'PharmaChain Ltd.',
    location: 'Karachi',
    avatar: 'UG',
    avatarClass: 'bg-slate-100 text-[#041238] border-slate-200',
    stars: 5,
    badge: 'Medical Packaging Client',
    quote:
      'Pharmaceutical packaging requires strict dimensional accuracy and tamper-evidence features. Executive Packs understood our compliance requirements from day one and delivered cartons with exact glue lines and crisp batch-code printing.',
    tags: ['Pharma Cartons', 'Tamper-Evident', 'Batch Printing'],
  },
];

function StarRow({ count, light = false }: { count: number; light?: boolean }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            light ? 'fill-[#3CD4FB] text-[#3CD4FB]' : 'fill-amber-400 text-amber-400'
          }`}
        />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const goTo = (idx: number) => {
    setActiveIdx(idx);
  };

  const prev = () => goTo((activeIdx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => goTo((activeIdx + 1) % TESTIMONIALS.length);

  useEffect(() => {
    autoTimerRef.current = setTimeout(() => {
      setActiveIdx((i) => (i + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => {
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    };
  }, [activeIdx]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const active = TESTIMONIALS[activeIdx];

  return (
    <section
      id="testimonials-section"
      className="w-full bg-white py-16 sm:py-24 border-t border-slate-200/80 relative overflow-hidden"
    >
      {/* Subtle Clean Background Accent */}
      <div className="absolute -top-28 right-0 w-96 h-96 bg-[#E6F4FF]/70 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── Top Split Header Row ── */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12 transition-all duration-500"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4FF] border border-[#99D6FF] text-[#0039A2] text-[11px] font-black uppercase tracking-widest mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0058D4] animate-pulse" />
              Verified Client Reviews
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#041238] tracking-tight leading-tight">
              Trusted by <span className="text-[#0058D4]">5,000+</span> Packaging Brands
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed font-medium">
              From fast-moving food chains to boutique skincare founders — see why brands rely on Executive Packs for print consistency and on-time delivery.
            </p>
          </div>

          {/* Aggregate Score Pill Card */}
          <div className="flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-[#F5F8FF] border border-slate-200/90 shadow-xs shrink-0 self-start lg:self-auto">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black text-[#041238] leading-none">4.9</span>
                <span className="text-xs font-bold text-slate-500">/ 5.0</span>
              </div>
              <div className="mt-1">
                <StarRow count={5} />
              </div>
            </div>
            <div className="h-9 w-px bg-slate-200" />
            <div className="text-xs">
              <div className="font-extrabold text-[#041238]">340+ Verified Orders</div>
              <div className="text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>99.4% On-Time Dispatch</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Split Showcase: Featured Spotlight (Left 5 Cols) + Compact Interactive Grid (Right 7 Cols) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Spotlight Card */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-gradient-to-br from-[#011C6B] via-[#01288F] to-[#0039A2] text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#011C6B]/15 border border-[#1E3A8A]/40 relative overflow-hidden">
            <Quote className="absolute top-6 right-6 w-12 h-12 text-[#3CD4FB]/20 pointer-events-none" />

            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#3CD4FB]/35 text-[#3CD4FB] text-[10px] font-black uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3CD4FB]" />
                  {active.badge}
                </span>
                <StarRow count={active.stars} light />
              </div>

              <blockquote className="text-sm sm:text-lg text-slate-50 leading-relaxed font-medium mb-6 min-h-[130px] transition-opacity duration-300">
                &ldquo;{active.quote}&rdquo;
              </blockquote>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {active.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#000A45]/50 text-[#BAE6FD] border border-white/15 font-mono font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-white/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#3CD4FB]/20 border border-[#3CD4FB]/40 text-[#3CD4FB] flex items-center justify-center font-black text-sm shrink-0">
                  {active.avatar}
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-white text-sm truncate">{active.name}</div>
                  <div className="text-sky-200/90 text-[11px] font-medium flex items-center gap-1 flex-wrap">
                    <span className="truncate">{active.company}</span>
                    <span>&middot;</span>
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{active.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous review"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#3CD4FB] text-white hover:text-[#020B2D] border border-white/20 flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next review"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#3CD4FB] text-white hover:text-[#020B2D] border border-white/20 flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 2x3 Selectable Verified Reviews Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {TESTIMONIALS.map((t, i) => {
              const isSelected = i === activeIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => goTo(i)}
                  className={`text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-[#EEF4FF] border-[#0058D4] shadow-md shadow-[#0039A2]/10 ring-1 ring-[#0058D4]/30'
                      : 'bg-[#F8FAFF] border-slate-200/90 hover:bg-white hover:border-[#0058D4]/50 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <StarRow count={t.stars} />
                      <span
                        className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                          isSelected
                            ? 'bg-[#0039A2] text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {t.location}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed line-clamp-2 font-medium mb-3">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2.5 border-t border-slate-200/70">
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center font-black text-xs shrink-0 ${t.avatarClass}`}
                    >
                      {t.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#041238] truncate">
                        {t.name}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1 truncate">
                        <Building2 className="w-3 h-3 shrink-0 text-[#0058D4]" />
                        <span className="truncate">{t.company}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Clean Light Closing CTA Strip (Separates crisply from Dark Footer below) ── */}
        <div className="mt-10 sm:mt-12 p-6 sm:p-8 rounded-3xl bg-[#F5F8FF] border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-black text-[#041238]">
              Ready to upgrade your packaging line?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
              Join 5,000+ brands across Pakistan &mdash; No MOQ limit, free CAD dielines &amp; fast dispatch.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/order"
              className="px-5 py-3 rounded-full border border-slate-300 bg-white hover:bg-[#EEF4FF] text-[#041238] font-bold text-xs transition whitespace-nowrap shrink-0"
            >
              Order Sample Kit
            </Link>
            <a
              href="#quote-section"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0039A2] hover:bg-[#0058D4] text-white font-extrabold text-xs shadow-md shadow-[#0039A2]/20 transition whitespace-nowrap shrink-0"
            >
              <span>Get Your Free Quote Today</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
