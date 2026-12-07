'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CustomShowcaseCard,
  DEFAULT_SITE_CMS,
  SectionMediaOverride,
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';
import { ArrowUpRight, Ruler, Sparkles } from 'lucide-react';
import { mapCategoryToDielineId } from '@/lib/dielineEngine';

export default function CustomFeaturedShowcase() {
  const [cards, setCards] = useState<CustomShowcaseCard[]>([]);
  const [sectionMedia, setSectionMedia] = useState<SectionMediaOverride>(
    DEFAULT_SITE_CMS.sectionMedia
  );

  useEffect(() => {
    const applyCms = (cms: ReturnType<typeof getCachedSiteCms>) => {
      setCards(
        (cms.customCards || []).filter(
          (c) => c.active && c.placement === 'homepage-featured'
        )
      );
      setSectionMedia(cms.sectionMedia || DEFAULT_SITE_CMS.sectionMedia);
    };

    applyCms(getCachedSiteCms());
    void fetchAndSyncSiteCms().then(applyCms);

    const onSync = () => applyCms(getCachedSiteCms());
    window.addEventListener(SITE_CMS_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const hasBanner = Boolean(sectionMedia.showcaseBannerImage?.trim());
  if (cards.length === 0 && !hasBanner) {
    return null;
  }

  return (
    <section
      id="featured-showcase-section"
      className="w-full overflow-x-clip py-10 sm:py-14 bg-[#F5F8FF] border-t border-slate-200/80"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {hasBanner && (
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="p-6 sm:p-8 md:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#0058D4] text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Featured Factory Spotlight</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#041238] tracking-tight">
                {sectionMedia.showcaseBannerTitle?.trim() || 'Custom Printed Packaging Highlights'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {sectionMedia.showcaseBannerSubtitle?.trim() ||
                  'Direct factory highlights configured for our featured packaging runs & bespoke bulk packaging orders.'}
              </p>
              <div className="pt-1 flex flex-wrap gap-2.5">
                <Link
                  href="/order"
                  className="px-4 py-2 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs"
                >
                  <span>Order Featured Box</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#3CD4FB]" />
                </Link>
                <Link
                  href="/dieline-studio"
                  className="px-4 py-2 rounded-full bg-slate-100 hover:bg-[#EFF6FF] text-[#041238] text-xs font-bold inline-flex items-center gap-1.5 border border-slate-200 transition"
                >
                  <Ruler className="w-3.5 h-3.5 text-[#0058D4]" />
                  <span>Open CAD Studio (mm)</span>
                </Link>
              </div>
            </div>
            <div className="h-56 sm:h-72 md:h-80 md:col-span-6 bg-slate-100 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sectionMedia.showcaseBannerImage}
                alt={sectionMedia.showcaseBannerTitle || 'Executive Packs Feature Banner'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {cards.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#011C6B] text-[#3CD4FB] text-[10px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3" />
                  <span>Featured Box Picks</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#041238] tracking-tight">
                  Custom Highlighted Packaging Cards
                </h2>
              </div>
              <Link
                href="/dieline-studio"
                className="text-xs font-bold text-[#0058D4] hover:underline inline-flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>View CAD Blueprints</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {cards.map((card) => {
                const dielineCat = mapCategoryToDielineId(card.category, card.orderProductId);
                return (
                  <div
                    key={card.id}
                    className="group rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-[#0058D4]/50 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square bg-slate-100 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={card.image || '/products/ep/bakery-1.jpg'}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        {card.badge && (
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#011C6B]/90 text-[#3CD4FB] text-[10px] font-bold shadow-xs">
                            {card.badge}
                          </span>
                        )}
                      </div>

                      <div className="p-3 sm:p-4 space-y-1.5">
                        <span className="inline-block text-[10px] font-mono font-bold text-[#0039A2] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
                          {card.category}
                        </span>
                        <h3 className="font-bold text-xs sm:text-sm text-[#041238] line-clamp-1">
                          {card.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:px-4 pb-3.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-[#041238] block">
                          MOQ: {card.moq} pcs
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono block">
                          {card.dimensions}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Link
                          href={`/dieline-studio?category=${encodeURIComponent(dielineCat)}`}
                          className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-[#EFF6FF] text-slate-700 hover:text-[#0058D4] text-[10px] font-bold transition hidden sm:inline-flex items-center gap-1"
                          title="Open CAD Drawing"
                        >
                          <Ruler className="w-3 h-3" />
                          <span>CAD</span>
                        </Link>
                        <Link
                          href={`/order?productId=${encodeURIComponent(card.orderProductId || 'bakery-gable-carry-box')}&dims=${encodeURIComponent(card.dimensions || '')}`}
                          className="px-2.5 py-1.5 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-[10px] font-bold inline-flex items-center gap-1 transition shadow-xs"
                        >
                          <span>{card.ctaLabel || 'Order'}</span>
                          <ArrowUpRight className="w-3 h-3 text-[#3CD4FB]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
