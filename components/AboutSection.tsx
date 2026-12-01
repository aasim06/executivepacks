'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Users,
  Package,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import {
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';

const STATS = [
  { value: '42+', label: 'Years of Heritage', icon: Award },
  { value: '5,000+', label: 'Brands Served', icon: Users },
  { value: '55+', label: 'Packaging Types', icon: Package },
  { value: '5 Days', label: 'Express Delivery', icon: Clock },
];

const TIMELINE = [
  { year: '1984', title: 'Founded as R.A Publishers', desc: 'Started as a printing & stationery house with deep roots in Karachi\'s industrial sector.' },
  { year: '1998', title: 'Corrugated Division Launched', desc: 'Expanded into full corrugated box manufacturing, serving food & retail clients across Pakistan.' },
  { year: '2010', title: 'Digital Printing & Custom Branding', desc: 'Invested in CMYK + spot UV digital printing presses — enabling small runs with high-resolution brand artwork.' },
  { year: '2019', title: 'Rigid & Luxury Packaging Line', desc: 'Added 1200 GSM greyboard rigid box production: magnetic flip, sleeve, and two-piece setup boxes for premium brands.' },
  { year: '2024', title: 'Executive Packs Brand Launch', desc: 'Rebranded as Executive Packs to serve e-commerce, cosmetics, and retail packaging with factory-direct B2B manufacturing and WhatsApp ordering.' },
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [factoryImage, setFactoryImage] = useState<string>('');
  const [factoryCaption, setFactoryCaption] = useState<string>('');

  useEffect(() => {
    const syncAbout = () => {
      const media = getCachedSiteCms().sectionMedia;
      setFactoryImage(media?.aboutSectionImage || '');
      setFactoryCaption(media?.aboutSectionCaption || '');
    };
    syncAbout();
    void fetchAndSyncSiteCms().then((cms) => {
      setFactoryImage(cms.sectionMedia?.aboutSectionImage || '');
      setFactoryCaption(cms.sectionMedia?.aboutSectionCaption || '');
    });
    window.addEventListener(SITE_CMS_EVENT, syncAbout);
    window.addEventListener('storage', syncAbout);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, syncAbout);
      window.removeEventListener('storage', syncAbout);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).style.opacity = '1';
            (entry.target as HTMLElement).style.transform = 'translateY(0)';
          }
        });
      },
      { threshold: 0.12 }
    );

    cardRefs.current.forEach((el) => {
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(32px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="w-full bg-[#F5F8FF] py-20 sm:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Section Header ── */}
        <div
          ref={(el) => { cardRefs.current[0] = el; }}
          className="text-center mb-14 sm:mb-18"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F4FF] border border-[#99D6FF] text-[#0039A2] text-[11px] font-black uppercase tracking-widest mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0058D4] animate-pulse" />
            Our Story
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-[#041238] tracking-tight leading-tight mb-4">
            42 Years of Packaging{' '}
            <span className="relative inline-block text-[#0058D4]">
              Excellence
              <svg className="absolute -bottom-1.5 left-0 w-full h-2.5 text-[#3CD4FB] pointer-events-none" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                <path d="M2 9C50 3 150 2 198 8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
          </h2>
          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Founded in 1984 under R.A Publishers, we have grown into one of Pakistan&apos;s most trusted bespoke packaging manufacturers — serving everything from street-level food chains to global cosmetic brands.
          </p>
        </div>

        {/* ── Stats Row ── */}
        <div
          ref={(el) => { cardRefs.current[1] = el; }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-16 sm:mb-20"
        >
          {STATS.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center text-center p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#93C5FD] hover:-translate-y-1 transition-all duration-300 group"
            >
              <s.icon className="w-6 h-6 text-[#0058D4] mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-3xl sm:text-4xl font-black text-[#041238] leading-none mb-1">{s.value}</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</span>
            </div>
          ))}
        </div>

        {/* ── Two Column: Story + Timeline ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-16 sm:mb-20 items-start">

              {/* Left: Brand Story */}
          <div ref={(el) => { cardRefs.current[2] = el; }}>
            <div className="sticky top-24">
              {factoryImage && (
                <div className="mb-6 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={factoryImage}
                      alt={factoryCaption || 'Executive Packs Factory Floor'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {factoryCaption && (
                    <p className="px-4 py-2 text-[11px] font-semibold text-slate-600 bg-slate-50 border-t border-slate-100">
                      {factoryCaption}
                    </p>
                  )}
                </div>
              )}
              <span className="text-xs font-black text-[#0058D4] uppercase tracking-widest font-mono mb-3 block">Who We Are</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#041238] leading-tight mb-4">
                Born in Karachi.<br />Built for Pakistan&apos;s Brands.
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4 font-medium">
                Executive Packs started as a family printing press and grew into a full-scale packaging manufacturer through decades of craft, investment, and customer trust. Today we operate state-of-the-art corrugated, rigid, and folding carton production lines under one roof.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 font-medium">
                Whether you need 25 luxury rigid gift boxes for a skincare launch or 50,000 printed mailers for a nationwide e-commerce rollout — we scale with you, without compromising on print quality or structural integrity.
              </p>

              <ul className="space-y-2 mb-7">
                {[
                  'No Minimum Order Quantity (MOQ from 25 pcs)',
                  'Free design assistance & dieline templates',
                  'GSM-certified materials with test reports',
                  'Dedicated account manager per client',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-sm text-slate-700 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#0058D4] mt-0.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#quote-section"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-sm transition-colors shadow-md shadow-[#011C6B]/20 group whitespace-nowrap shrink-0"
              >
                <span>Get a Free Quote</span>
                <ArrowRight className="w-4 h-4 text-[#3CD4FB] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </a>
            </div>
          </div>

          {/* Right: Timeline */}
          <div ref={(el) => { cardRefs.current[3] = el; }}>
            <span className="text-xs font-black text-[#0058D4] uppercase tracking-widest font-mono mb-3 block">Our Journey</span>
            <div className="relative pl-6 border-l-2 border-[#BAE6FD] space-y-7">
              {TIMELINE.map((t) => (
                <div key={t.year} className="relative">
                  <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-[#0058D4] border-2 border-white shadow-sm" />
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-[#0039A2] font-mono bg-[#E6F4FF] px-2 py-0.5 rounded-full border border-[#99D6FF]">{t.year}</span>
                    <h4 className="font-black text-sm text-[#041238]">{t.title}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
