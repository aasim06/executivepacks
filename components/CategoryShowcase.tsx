'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { CATEGORIES_LIST, PACKAGING_PRODUCTS, PackagingProduct } from '@/data/categories';
import { getStoredProducts } from '@/lib/adminStore';
import {
  CustomShowcaseCard,
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
} from '@/lib/homepageCms';

const CategoryModal = dynamic(() => import('./CategoryModal'), { ssr: false });
import { 
  Bookmark, 
  Plus, 
  ArrowUpRight, 
  ChevronRight, 
  Check, 
  Download, 
  Eye, 
  Sparkles,
  Layers,
  ChevronDown,
  Loader2
} from 'lucide-react';

// Filter tags aligned directly to Executive Packs photographed packaging lines
const GALLERY_TAGS = [
  { 
    id: 'all', 
    label: 'All Packaging', 
    title: 'Custom Packaging Showcase', 
    subtitle: 'All 29 Executive Packs product designs across Bakery, Carry Bags, Electronics, Hanger, Medicine & Rigid lines.' 
  },
  { 
    id: 'bakery-boxes', 
    label: 'Bakery Boxes', 
    title: 'Bakery & Pastry Boxes', 
    subtitle: 'Window cake cartons, éclair boxes, angled pie displays, burger clamshells, and gable bakery carriers.' 
  },
  { 
    id: 'carry-bags', 
    label: 'Carry Bags', 
    title: 'Paper Carry Bags', 
    subtitle: 'Die-cut oval handle, arched grip, wide takeout paper totes, and rope-handle boutique shopping bags.' 
  },
  { 
    id: 'electronics-boxes', 
    label: 'Electronics Boxes', 
    title: 'Electronics & Tech Packaging', 
    subtitle: 'Euro-slot pegboard retail cartons and handle-top appliance boxes built for consumer electronics.' 
  },
  { 
    id: 'hanger-boxes', 
    label: 'Hanger Boxes', 
    title: 'Retail Hanger Boxes', 
    subtitle: 'Arched-header, stepped-shoulder euro-slot cartons, and extended punch-handle display packaging.' 
  },
  { 
    id: 'medicine-boxes', 
    label: 'Medicine & Pharma', 
    title: 'Medicine & Pharma Boxes', 
    subtitle: 'Clinical blister cartons, herbal medicine sleeves, tall bottle boxes, and pharmacy POP counter displays.' 
  },
  { 
    id: 'rigid-boxes', 
    label: 'Rigid Boxes', 
    title: 'Rigid Luxury Setup Boxes', 
    subtitle: 'Handcrafted magnetic book-style rigid boxes and two-piece telescoping setup gift cartons.' 
  },
];

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  'food-bakery': 'bakery-boxes',
  'home-kitchen': 'bakery-boxes',
  'rigid-luxury': 'rigid-boxes',
  'cosmetics': 'medicine-boxes',
  'custom-boxes': 'hanger-boxes',
  'shipping-mailers': 'electronics-boxes',
  'apparel': 'carry-bags',
};

function resolveCategoryTag(rawTag: string): string {
  return LEGACY_CATEGORY_MAP[rawTag] || rawTag;
}

function interleaveByCategory(items: PackagingProduct[]): PackagingProduct[] {
  const buckets = new Map<string, PackagingProduct[]>();
  for (const item of items) {
    const list = buckets.get(item.category);
    if (list) list.push(item);
    else buckets.set(item.category, [item]);
  }
  const queues = Array.from(buckets.values());
  const out: PackagingProduct[] = [];
  let idx = 0;
  while (out.length < items.length) {
    let added = false;
    for (const q of queues) {
      if (idx < q.length) {
        out.push(q[idx]);
        added = true;
      }
    }
    if (!added) break;
    idx++;
  }
  return out;
}

export default function CategoryShowcase() {
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [activeProduct, setActiveProduct] = useState<PackagingProduct | null>(null);
  const [products, setProducts] = useState<PackagingProduct[]>(PACKAGING_PRODUCTS);
  const [savedFavorites, setSavedFavorites] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const tagsScrollRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<PackagingProduct[]>(PACKAGING_PRODUCTS);
  productsRef.current = products;

  // Sync products with Admin Panel local storage, CMS showcase cards & cross-tab events
  useEffect(() => {
    const mapCmsCardToProduct = (c: CustomShowcaseCard): PackagingProduct => ({
      id: c.id,
      name: c.title,
      category: resolveCategoryTag(c.category || 'bakery-boxes'),
      categoryLabel: c.category || 'Featured',
      tagline: c.subtitle || 'Custom manufactured packaging box',
      description: c.subtitle || 'Custom manufactured packaging box built to specification.',
      image: c.image || '/products/ep/bakery-1.jpg',
      badge: c.badge || 'Featured',
      badgeColor: 'bg-sky-100 text-[#0039A2] border-sky-300',
      moq: c.moq || 250,
      leadTime: c.leadTime || '5-7 Business Days',
      materials: ['350 GSM Virgin SBS', 'Offset CMYK Print'],
      features: ['Custom dimensions supported', 'Direct factory WhatsApp order'],
      dimensions: { standard: c.dimensions || '220mm × 160mm × 85mm', customizable: true },
    });

    const syncProducts = () => {
      const stored = getStoredProducts();
      const baseList = stored && stored.length > 0 ? stored : PACKAGING_PRODUCTS;
      const cmsCards = (getCachedSiteCms().customCards || [])
        .filter((c) => c.active && c.placement === 'originals-showcase')
        .map(mapCmsCardToProduct);
      const dedupedBase = baseList.filter((b) => !cmsCards.some((c) => c.id === b.id));
      setProducts([...cmsCards, ...dedupedBase]);
    };

    syncProducts();
    void fetchAndSyncSiteCms().then(() => syncProducts());
    window.addEventListener('storage', syncProducts);
    window.addEventListener('executive_catalog_updated', syncProducts);
    window.addEventListener(SITE_CMS_EVENT, syncProducts);

    // Navbar & Hero Dropdown Event Listeners
    const handleCategoryEvent = (e: any) => {
      if (e.detail) {
        setSelectedTag(resolveCategoryTag(String(e.detail)));
        setVisibleCount(8);
        const el = document.getElementById('categories-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    const handleOpenProduct = (e: any) => {
      if (e.detail) {
        const q = String(e.detail).toLowerCase();
        const prod = productsRef.current.find(
          (p) => p.id === e.detail || p.name.toLowerCase().includes(q)
        );
        if (prod) {
          setActiveProduct(prod);
        }
        const el = document.getElementById('categories-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('select_packaging_category', handleCategoryEvent);
    window.addEventListener('open_category', handleCategoryEvent);
    window.addEventListener('open_product_modal', handleOpenProduct);

    // URL Search param check on initial mount
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('cat');
      const prodId = params.get('productId') || params.get('product');
      if (cat) {
        setSelectedTag(resolveCategoryTag(cat));
      }
      if (prodId) {
        const match = PACKAGING_PRODUCTS.find(p => p.id === prodId);
        if (match) setActiveProduct(match);
      }
    }

    return () => {
      window.removeEventListener('storage', syncProducts);
      window.removeEventListener('executive_catalog_updated', syncProducts);
      window.removeEventListener(SITE_CMS_EVENT, syncProducts);
      window.removeEventListener('select_packaging_category', handleCategoryEvent);
      window.removeEventListener('open_category', handleCategoryEvent);
      window.removeEventListener('open_product_modal', handleOpenProduct);
    };
  }, []);

  // Reset pagination count on category/tag change
  useEffect(() => {
    setVisibleCount(8);
  }, [selectedTag]);

  const flashToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleFavorite = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    const updated = { ...savedFavorites, [productId]: !savedFavorites[productId] };
    setSavedFavorites(updated);
    if (updated[productId]) {
      flashToast('Saved to your packaging collection!');
    } else {
      flashToast('Removed from saved collection.');
    }
  };

  // Scroll tags smoothly
  const scrollTagsRight = () => {
    if (tagsScrollRef.current) {
      tagsScrollRef.current.scrollBy({ left: 240, behavior: 'smooth' });
    }
  };

  // Filter products strictly by selected category tag
  const filteredProducts =
    selectedTag === 'all' || selectedTag === 'boxes'
      ? interleaveByCategory(products)
      : products.filter((prod) => prod.category === resolveCategoryTag(selectedTag));

  // Slice for Load More pagination (8 per view)
  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 8);
      setIsLoadingMore(false);
    }, 250);
  };

  const currentTagInfo = GALLERY_TAGS.find((t) => t.id === selectedTag) || {
    id: selectedTag,
    label: selectedTag,
    title: selectedTag,
    subtitle: 'Explore custom manufacturing specifications and place your order directly on WhatsApp.',
  };

  return (
    <section id="categories-section" className="w-full overflow-x-clip py-6 sm:py-16 bg-white border-t border-slate-200/80">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-20 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#011C6B] text-white text-xs font-semibold shadow-2xl border border-[#3CD4FB]/40 animate-in fade-in">
            <Check className="w-3.5 h-3.5 text-[#3CD4FB]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Header: Executive Packs Branded Originals */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#011C6B] text-[#3CD4FB] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-2.5 shadow-xs">
            <Sparkles className="w-3 h-3 text-[#3CD4FB]" />
            <span>Executive Packs Originals &bull; Official Studio Showcase</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-2 mb-3 sm:mb-4">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#041238] tracking-tight transition-all duration-300">
              {currentTagInfo.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium transition-all duration-300">
              {currentTagInfo.subtitle}
            </p>
          </div>

          {/* Horizontal Pill Tags Toolbar with Native Momentum Scroll */}
          <div className="relative flex items-center gap-2 min-w-0">
            <div 
              ref={tagsScrollRef}
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto min-w-0 pb-2 scrollbar-none no-scrollbar flex-1 touch-pan-x"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {GALLERY_TAGS.map((tag) => {
                const isSelected = selectedTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    onClick={() => setSelectedTag(tag.id)}
                    className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border shrink-0 active:scale-95 ${
                      isSelected
                        ? 'bg-[#0039A2] text-white border-[#0039A2] shadow-sm shadow-[#0039A2]/25'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#0058D4] hover:bg-[#EEF4FF]'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow Button */}
            <button
              onClick={scrollTagsRight}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-[#EEF4FF] text-slate-600 hover:text-[#0039A2] transition shrink-0 hidden sm:flex items-center justify-center shadow-xs"
              title="Scroll tags"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2-Column Mobile App Grid & 4-Column Desktop Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
          {displayedProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              isFavorited={!!savedFavorites[product.id]}
              onSelect={() => setActiveProduct(product)}
              onToggleFavorite={(e) => toggleFavorite(e, product.id)}
            />
          ))}
        </div>

        {/* Full-Width Load More Button */}
        {visibleCount < filteredProducts.length && (
          <div className="mt-8 sm:mt-10 w-full">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="w-full py-3 sm:py-3.5 px-4 rounded-lg border border-slate-200 hover:border-[#0058D4] bg-white hover:bg-[#EEF4FF] text-slate-600 hover:text-[#0039A2] text-xs sm:text-sm font-semibold transition-all duration-200 shadow-xs flex items-center justify-center gap-2 active:scale-[0.99] cursor-pointer whitespace-nowrap"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#0058D4] shrink-0" />
                  <span>Loading...</span>
                </>
              ) : (
                <span>Load more ({filteredProducts.length - visibleCount} remaining)</span>
              )}
            </button>
          </div>
        )}

        {/* Showing All Footer Indicator */}
        {filteredProducts.length > 8 && visibleCount >= filteredProducts.length && (
          <div className="mt-8 flex justify-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EEF4FF] text-[#0039A2] text-xs font-medium border border-[#BAE6FD]">
              <Check className="w-3.5 h-3.5 text-[#0058D4]" />
              Showing all {filteredProducts.length} packaging specifications
            </span>
          </div>
        )}

        {/* Empty state if tag has no matches */}
        {filteredProducts.length === 0 && (
          <div className="py-16 text-center text-slate-500">
            <p className="text-sm font-semibold">No packaging formats found for this tag.</p>
            <button
              onClick={() => setSelectedTag('all')}
              className="mt-3 px-4 py-2 rounded-xl bg-[#0039A2] text-white text-xs font-bold whitespace-nowrap"
            >
              Show All Boxes
            </button>
          </div>
        )}

      </div>

      {/* Specification & Price Breakdown Modal */}
      <CategoryModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </section>
  );
}

function ProductCard({
  product,
  index,
  isFavorited,
  onSelect,
  onToggleFavorite,
}: {
  product: PackagingProduct;
  index: number;
  isFavorited: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const hasAlternate = !!product.hoverImage && product.hoverImage !== product.image;

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative min-w-0 rounded-2xl overflow-hidden bg-white border border-slate-200/90 hover:border-[#0058D4]/50 cursor-pointer shadow-xs hover:shadow-xl hover:shadow-[#0039A2]/10 transition-all duration-200 flex flex-col justify-between active:scale-[0.98] will-change-transform content-visibility-auto"
    >
      {/* Image Container with Smooth Dual-Angle Reveal */}
      <div className="relative w-full aspect-square overflow-hidden bg-slate-100">
        {/* Primary Angle */}
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.dataset.fallback) {
              target.dataset.fallback = 'true';
              target.src = '/products/ep/hanger-1.jpg';
            }
          }}
          className={`w-full h-full object-cover object-center transition-all duration-300 ease-out ${
            hasAlternate && isHovered
              ? 'opacity-0 scale-105'
              : 'opacity-100 group-hover:scale-105'
          }`}
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
        />

        {/* Hover Angle (Open / Inside View) - loaded on demand on hover */}
        {hasAlternate && isHovered && (
          <img
            src={product.hoverImage}
            alt={`${product.name} alternate view`}
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src !== product.image) {
                target.src = product.image;
              }
            }}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-100 scale-105 transition-all duration-300 ease-out"
            decoding="async"
          />
        )}

        {/* Signature Origin Badge on Card */}
        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-[#011C6B]/85 backdrop-blur-md text-[9px] text-white font-semibold flex items-center gap-1 pointer-events-none shadow-xs">
          <Sparkles className="w-2.5 h-2.5 text-[#3CD4FB]" />
          <span className="hidden xs:inline">EP Original</span>
        </div>

        {/* Top-Right Favorite Bookmark Button */}
        <button
          onClick={onToggleFavorite}
          className={`absolute top-2 right-2 p-1.5 rounded-lg backdrop-blur-md transition ${
            isFavorited 
              ? 'bg-[#3CD4FB] text-[#011C6B] font-bold shadow-sm' 
              : 'bg-white/85 hover:bg-white text-slate-700 opacity-90 group-hover:opacity-100'
          }`}
          title="Save to Collection"
        >
          <Bookmark className="w-3 h-3 fill-current" />
        </button>
      </div>

      {/* Card Info Body */}
      <div className="p-2.5 sm:p-3.5 min-w-0 flex flex-col justify-between flex-1 bg-white">
        <div className="min-w-0">
          <span className="text-[9px] sm:text-[10px] font-mono font-bold text-[#0039A2] bg-[#E8F5FF] px-1.5 py-0.5 rounded border border-[#BAE6FD] uppercase truncate max-w-full inline-block">
            {product.categoryLabel || 'Custom Box'}
          </span>
          <h3 className="font-bold text-xs sm:text-sm text-[#041238] truncate mt-1 leading-snug group-hover:text-[#0058D4] transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-sm font-extrabold text-[#041238] block leading-tight">
              MOQ: {product.moq} pcs
            </span>
            <span className="text-[9px] sm:text-[10px] text-emerald-700 font-semibold block truncate">
              {product.leadTime || '5-7 Business Days'}
            </span>
          </div>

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
              href={`/order?productId=${product.id}`}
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
