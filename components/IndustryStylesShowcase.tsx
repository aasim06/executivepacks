'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  INDUSTRY_CATEGORIES_LIST,
  INDUSTRY_STYLE_ITEMS,
  IndustryStyleItem,
  toPackagingProduct,
} from '@/data/industryCatalog';
import {
  CustomShowcaseCard,
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';
import type { PackagingProduct } from '@/data/categories';
import { ArrowUpRight, Check, ChevronRight, Layers, Loader2 } from 'lucide-react';

const CategoryModal = dynamic(() => import('./CategoryModal'), { ssr: false });

export default function IndustryStylesShowcase() {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(16);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [activeProduct, setActiveProduct] = useState<PackagingProduct | null>(null);
  const [cmsIndustryCards, setCmsIndustryCards] = useState<IndustryStyleItem[]>([]);
  const tagsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mapCard = (c: CustomShowcaseCard): IndustryStyleItem => ({
      id: c.id,
      name: c.title,
      industry: c.category.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'retail',
      industryLabel: c.category || 'Featured Style',
      image: c.image || '/products/ep/bakery-1.jpg',
    });
    const syncCards = () => {
      const custom = (getCachedSiteCms().customCards || [])
        .filter((c) => c.active && c.placement === 'industry-showcase')
        .map(mapCard);
      setCmsIndustryCards(custom);
    };
    syncCards();
    void fetchAndSyncSiteCms().then(() => syncCards());
    window.addEventListener(SITE_CMS_EVENT, syncCards);
    window.addEventListener('storage', syncCards);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, syncCards);
      window.removeEventListener('storage', syncCards);
    };
  }, []);

  const allItems = useMemo(
    () => [...cmsIndustryCards, ...INDUSTRY_STYLE_ITEMS],
    [cmsIndustryCards]
  );

  const filteredItems = useMemo(() => {
    if (selectedIndustry === 'all') return allItems;
    return allItems.filter(
      (item) =>
        item.industry === selectedIndustry ||
        item.industryLabel.toLowerCase().includes(selectedIndustry.toLowerCase())
    );
  }, [selectedIndustry, allItems]);

  const displayedItems = filteredItems.slice(0, visibleCount);

  const currentIndustryLabel = useMemo(() => {
    if (selectedIndustry === 'all') return '25 Commercial Industries';
    return INDUSTRY_CATEGORIES_LIST.find((c) => c.id === selectedIndustry)?.label || 'Custom Industry';
  }, [selectedIndustry]);

  const handleSelectIndustry = (id: string) => {
    setSelectedIndustry(id);
    setVisibleCount(id === 'all' ? 16 : 24);
  };

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 16);
      setIsLoadingMore(false);
    }, 250);
  };

  const scrollTagsRight = () => {
    tagsScrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' });
  };

  return (
    <section
      id="industries-showcase-section"
      className="w-full overflow-x-clip py-10 sm:py-16 bg-[#F5F8FF] border-t border-slate-200/90"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Distinct Section Header (Separate from EP Originals above) */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4FF] text-[#0039A2] border border-[#99D6FF] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-2.5">
            <Layers className="w-3 h-3 text-[#0058D4]" />
            <span>Custom Formats Across 23 Industries &bull; Printed With Your Brand</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-2 mb-3 sm:mb-4">
            <h2 className="text-2xl sm:text-4xl font-black text-[#041238] tracking-tight">
              {selectedIndustry === 'all'
                ? 'Industry Packaging Reference Styles'
                : `${currentIndustryLabel} Packaging Styles`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              {filteredItems.length} custom made-to-order formats &bull; Branded &amp; manufactured to your specs.
            </p>
          </div>

          {/* 25-Industry Horizontal Filter Bar */}
          <div className="relative flex items-center gap-2 min-w-0">
            <div
              ref={tagsScrollRef}
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto min-w-0 pb-2 scrollbar-none no-scrollbar flex-1 touch-pan-x"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              <button
                type="button"
                onClick={() => handleSelectIndustry('all')}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border shrink-0 active:scale-95 ${
                  selectedIndustry === 'all'
                    ? 'bg-[#011C6B] text-white border-[#011C6B] shadow-sm shadow-[#011C6B]/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0058D4] hover:bg-[#EEF4FF]'
                }`}
              >
                All Industries ({INDUSTRY_STYLE_ITEMS.length})
              </button>

              {INDUSTRY_CATEGORIES_LIST.map((cat) => {
                const isSelected = selectedIndustry === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectIndustry(cat.id)}
                    className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border shrink-0 active:scale-95 ${
                      isSelected
                        ? 'bg-[#0039A2] text-white border-[#0039A2] shadow-sm shadow-[#0039A2]/25'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#0058D4] hover:bg-[#EEF4FF]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={scrollTagsRight}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-[#EEF4FF] text-slate-600 hover:text-[#0039A2] transition shrink-0 hidden sm:flex items-center justify-center shadow-xs"
              title="Scroll industries"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean 2-col Mobile / 4-col Desktop Style Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
          {displayedItems.map((item, idx) => (
            <IndustryStyleCard
              key={item.id}
              item={item}
              index={idx}
              onSelect={() => setActiveProduct(toPackagingProduct(item))}
            />
          ))}
        </div>

        {/* Load More Control */}
        {visibleCount < filteredItems.length && (
          <div className="mt-8 sm:mt-10 w-full">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="w-full py-3 sm:py-3.5 px-4 rounded-lg border border-slate-200 hover:border-[#0058D4] bg-white hover:bg-[#EEF4FF] text-slate-600 hover:text-[#0039A2] text-xs sm:text-sm font-semibold transition-all duration-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#0058D4] shrink-0" />
                  <span>Loading styles...</span>
                </>
              ) : (
                <span>
                  Load more {selectedIndustry === 'all' ? 'styles' : currentIndustryLabel.toLowerCase()} ({filteredItems.length - visibleCount} remaining)
                </span>
              )}
            </button>
          </div>
        )}

        {filteredItems.length > 16 && visibleCount >= filteredItems.length && (
          <div className="mt-8 flex justify-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#0039A2] text-xs font-medium border border-[#BAE6FD]">
              <Check className="w-3.5 h-3.5 text-[#0058D4]" />
              Showing all {filteredItems.length} styles in {currentIndustryLabel}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Spec & Quote/Order Modal */}
      <CategoryModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </section>
  );
}

function IndustryStyleCard({
  item,
  index,
  onSelect,
}: {
  item: IndustryStyleItem;
  index: number;
  onSelect: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className="group relative min-w-0 rounded-2xl overflow-hidden bg-white border border-slate-200/90 hover:border-[#0058D4]/50 cursor-pointer shadow-xs hover:shadow-xl hover:shadow-[#0039A2]/10 transition-all duration-200 flex flex-col justify-between active:scale-[0.98]"
    >
      <div className="relative w-full aspect-square overflow-hidden bg-[#F2F3F5]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
        />

        {/* Reference Category Pill */}
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-sm border border-slate-200/80 text-[9px] font-bold text-[#041238] shadow-xs truncate max-w-[72%]">
          {item.industryLabel}
        </span>

        {/* Official Executive Packs Brand Logo Badge */}
        <div className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#011C6B]/90 backdrop-blur-md border border-[#3CD4FB]/45 shadow-xs pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/executive-packs-logo.jpg"
            alt="Executive Packs"
            className="w-3.5 h-3.5 rounded-[3px] object-cover shrink-0"
          />
          <span className="text-[8px] font-extrabold text-white tracking-tight uppercase whitespace-nowrap">
            Executive Packs
          </span>
        </div>
      </div>

      <div className="p-2.5 sm:p-3.5 min-w-0 flex flex-col justify-between flex-1 bg-white">
        <div className="min-w-0">
          <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500 block">
            Custom Printed to Order
          </span>
          <h3 className="font-bold text-xs sm:text-sm text-[#041238] truncate mt-0.5 leading-snug group-hover:text-[#0058D4] transition-colors">
            {item.name}
          </h3>
        </div>

        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <span className="text-[10px] font-semibold text-slate-500 truncate">From 250 pcs</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition hidden sm:inline-flex whitespace-nowrap"
            >
              Details
            </button>
            <a
              href={`/order?productId=${item.id}`}
              onClick={(e) => e.stopPropagation()}
              className="px-2.5 py-1 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-[10px] font-bold transition inline-flex items-center gap-1 shadow-2xs whitespace-nowrap shrink-0"
            >
              <span>Order</span>
              <ArrowUpRight className="w-3 h-3 text-[#3CD4FB] shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
