'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { toPackagingProduct } from '@/data/industryCatalog';
import {
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
  resolveIndustryStyleItems,
} from '@/lib/homepageCms';

const CategoryModal = dynamic(() => import('@/components/CategoryModal'), { ssr: false });
const CustomQuoteStudio = dynamic(() => import('@/components/CustomQuoteStudio'), {
  loading: () => (
    <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
      <div className="text-xs font-mono font-bold text-[#0039A2] animate-pulse">Loading Custom Quote Studio...</div>
    </div>
  ),
});
import { CategoryMeta } from '@/data/categoriesMeta';
import { PackagingProduct } from '@/data/categories';
import { 
  Sparkles, 
  ArrowRight, 
  Layers, 
  ChevronRight,
  CheckCircle2,
  Eye
} from 'lucide-react';

interface ClientProps {
  isSingleProduct: boolean;
  categoryMeta?: CategoryMeta;
  products?: PackagingProduct[];
  product?: PackagingProduct;
  relatedProducts?: PackagingProduct[];
}

const FALLBACK_BOX_IMG = '/products/ep/hanger-1.jpg';

export default function CategoryDetailClient({
  isSingleProduct,
  categoryMeta,
  products = [],
  product,
  relatedProducts = [],
}: ClientProps) {
  const [activeModalProduct, setActiveModalProduct] = useState<PackagingProduct | null>(null);
  const [liveProducts, setLiveProducts] = useState<PackagingProduct[]>(products);

  useEffect(() => {
    setLiveProducts(products);
  }, [products]);

  useEffect(() => {
    const filter = categoryMeta?.targetFilter || '';
    if (isSingleProduct || !filter.startsWith('industry:')) return;

    const indKey = filter.slice('industry:'.length);
    const syncCategoryProducts = () => {
      const resolved = resolveIndustryStyleItems(getCachedSiteCms());
      const matched =
        indKey === 'all'
          ? resolved
          : resolved.filter((item) => item.industry === indKey);
      setLiveProducts(matched.map(toPackagingProduct));
    };

    syncCategoryProducts();
    void fetchAndSyncSiteCms().then(() => syncCategoryProducts());
    window.addEventListener(SITE_CMS_EVENT, syncCategoryProducts);
    window.addEventListener('storage', syncCategoryProducts);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, syncCategoryProducts);
      window.removeEventListener('storage', syncCategoryProducts);
    };
  }, [isSingleProduct, categoryMeta?.targetFilter]);

  // If single product page view
  if (isSingleProduct && product) {
    return (
      <div className="min-h-screen bg-[#F5F8FF] text-[#071330] flex flex-col justify-between selection:bg-sky-200 selection:text-[#00184F]">
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 sm:pb-24">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 font-medium">
            <Link href="/" className="hover:text-[#0039A2] transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/#categories-section" className="hover:text-[#0039A2] transition">Custom Packaging</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#041238] font-bold truncate">{product.name}</span>
          </nav>

          {/* Product Hero 2-Column Presentation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
            
            {/* Left 6 cols: Big Premium Image Showcase */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-4/3 rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-sm flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={product.image} 
                  alt={product.name}
                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_BOX_IMG; }}
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-md">
                  IN STOCK
                </span>
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/95 text-[#041238] text-xs font-bold shadow-sm border border-slate-200">
                  {product.badge}
                </span>
              </div>

              {/* Quick Spec Highlights */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-slate-500 block text-[11px] font-semibold mb-1">Standard Dieline:</span>
                  <span className="font-extrabold text-[#041238] block text-xs">{product.dimensions?.standard || 'Custom 1:1 Proof'}</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-slate-500 block text-[11px] font-semibold mb-1">Turnaround Time:</span>
                  <span className="font-extrabold text-[#041238] block text-xs">{product.leadTime || '5-7 Business Days'}</span>
                </div>
              </div>
            </div>

            {/* Right 6 cols: Title, Pricing & CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-mono font-bold text-[#0039A2] uppercase tracking-wider bg-[#E6F4FF] px-2.5 py-1 rounded-md border border-[#99D6FF]">
                  {product.categoryLabel}
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#041238] tracking-tight mt-2.5">
                  {product.name}
                </h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Batch Quantity Selection (Zero Prices — Direct WhatsApp Order) */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Factory Batch Options (Made to Order)</span>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded whitespace-nowrap">MOQ: {product.moq} pcs</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(product.pricingTiers && product.pricingTiers.length > 0
                    ? product.pricingTiers
                    : [
                        { qty: `${product.moq} pcs` },
                        { qty: `${product.moq * 2} pcs` },
                        { qty: `${product.moq * 4} pcs` },
                        { qty: `${product.moq * 10} pcs` },
                      ]
                  ).map((tier, i) => {
                    const numericQty = parseInt(tier.qty.replace(/[^0-9]/g, ''), 10) || product.moq;
                    return (
                      <Link
                        key={i}
                        href={`/order?productId=${product.id}&qty=${numericQty}`}
                        className="p-2.5 rounded-xl bg-[#F5F8FF] hover:bg-[#E6F4FF] border border-slate-200/80 hover:border-[#0058D4] text-center transition group"
                      >
                        <span className="block text-xs font-extrabold text-[#041238] group-hover:text-[#0039A2]">{tier.qty}</span>
                        <span className="block text-[9px] text-emerald-700 font-semibold mt-0.5">Order Direct &rarr;</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* CTA Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={`/order?productId=${product.id}`}
                  className="flex-1 py-3.5 px-6 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-xs uppercase tracking-wider transition text-center shadow-md flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Configure & Order Now</span>
                  <ArrowRight className="w-4 h-4 text-[#3CD4FB] shrink-0" />
                </Link>
                <a
                  href="#quote-studio"
                  className="py-3.5 px-6 rounded-full bg-[#E6F4FF] hover:bg-[#D1EBFE] text-[#0039A2] font-bold text-xs uppercase tracking-wider transition text-center border border-[#99D6FF] inline-flex items-center justify-center whitespace-nowrap shrink-0"
                >
                  Bespoke Dimensions Quote &darr;
                </a>
              </div>
            </div>

          </div>

          {/* Full-Width Interactive Custom Quote Studio Section */}
          <div id="quote-studio" className="scroll-mt-24 mb-16 sm:mb-20">
            <CustomQuoteStudio 
              initialProduct={product.name} 
              initialProductId={product.id}
              initialImage={product.image}
              initialCategory={product.categoryLabel} 
            />
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="pt-10 border-t border-slate-200 mb-16">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#041238] mb-6">
                Related {product.categoryLabel} Packaging Boxes
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {relatedProducts.map(rel => (
                  <div key={rel.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition flex flex-col">
                    <div className="relative aspect-square bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={rel.image} 
                        alt={rel.name} 
                        onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_BOX_IMG; }}
                        className="w-full h-full object-cover" 
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold">
                        IN STOCK
                      </span>
                      {!rel.image.startsWith('/products/ep/') && (
                        <div className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#011C6B]/90 backdrop-blur-md border border-[#3CD4FB]/45 shadow-xs pointer-events-none">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/assets/executive-packs-logo.jpg" alt="Executive Packs" className="w-3.5 h-3.5 rounded-[3px] object-cover shrink-0" />
                          <span className="text-[8px] font-extrabold text-white tracking-tight uppercase whitespace-nowrap">Executive Packs</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-[#041238] line-clamp-1">{rel.name}</h3>
                        <span className="text-[11px] font-mono font-bold text-[#0039A2] mt-0.5 block">MOQ: {rel.moq} pcs</span>
                      </div>
                      <Link
                        href={`/order?productId=${rel.id}`}
                        className="mt-3 w-full py-2 px-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-[11px] font-bold text-center block transition whitespace-nowrap"
                      >
                        Order This Box
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>

        <Footer />
        <CategoryModal product={activeModalProduct} onClose={() => setActiveModalProduct(null)} />
      </div>
    );
  }

  // Category Catalog View
  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#071330] flex flex-col justify-between selection:bg-sky-200 selection:text-[#00184F]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 sm:pb-24">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 font-medium">
          <Link href="/" className="hover:text-[#0039A2] transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/#categories-section" className="hover:text-[#0039A2] transition">
            {categoryMeta?.group || 'Custom Packaging'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#041238] font-bold truncate">{categoryMeta?.name}</span>
        </nav>

        {/* Hero Banner for Category */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4FF] text-[#0039A2] text-xs font-bold border border-[#99D6FF]">
                <Sparkles className="w-3.5 h-3.5 text-[#0058D4]" />
                <span>{categoryMeta?.group} • Wholesale Direct</span>
              </div>
              
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#041238] tracking-tight leading-tight">
                {categoryMeta?.h1}
              </h1>

              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                {categoryMeta?.description}
              </p>

              {/* Highlights pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {categoryMeta?.features.map((feat, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0058D4] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* CTAs */}
              <div className="pt-4 flex flex-wrap items-center gap-3">
                <a
                  href="#quote-studio"
                  className="px-6 py-3.5 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-xs uppercase tracking-wider transition shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Request Custom Dieline & Quote</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                </a>
                <a
                  href="#catalog-grid"
                  className="px-5 py-3.5 rounded-full border border-slate-300 text-slate-700 font-bold text-xs hover:bg-[#EEF4FF] transition inline-flex items-center justify-center whitespace-nowrap shrink-0"
                >
                  Browse {liveProducts.length} Box Models &darr;
                </a>
              </div>
            </div>

            {/* Hero Image */}
            <div className="lg:col-span-5">
              <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-[#F5F6F8] border border-slate-200 shadow-inner flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={categoryMeta?.heroImage} 
                  alt={categoryMeta?.name}
                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_BOX_IMG; }}
                  className="w-full h-full object-contain p-2"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#000A45]/60 via-transparent to-transparent flex items-end p-4">
                  <span className="text-white text-xs font-bold drop-shadow">
                    ISO 9001:2015 & FSC® Certified Manufacturing
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Section Header: Box Models */}
        <div id="catalog-grid" className="scroll-mt-24 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#041238] tracking-tight">
              Featured {categoryMeta?.name} Box Models
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a packaging format to view structural specifications, custom dimensions, and dieline proofs.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0039A2] bg-[#E6F4FF] border border-[#BAE6FD] px-3 py-1 rounded-full shrink-0 whitespace-nowrap">
            {liveProducts.length} Products Found
          </span>
        </div>

        {/* Full-Width 4-Column Box Models Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mb-16">
          {liveProducts.map((prod) => (
            <div 
              key={prod.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 hover:border-[#0058D4]/50 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
            >
              {/* Product Image */}
              <div className="relative aspect-square bg-slate-100 overflow-hidden cursor-pointer" onClick={() => setActiveModalProduct(prod)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={prod.image} 
                  alt={prod.name}
                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_BOX_IMG; }}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Green "IN STOCK" Badge */}
                <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white shadow-xs uppercase tracking-wider">
                  IN STOCK
                </span>

                {/* Left Attribute Badge */}
                <span className={`absolute top-2.5 left-2.5 text-[9px] font-bold px-2 py-0.5 rounded-full border shadow-xs ${prod.badgeColor || 'bg-white text-[#041238] border-slate-200'}`}>
                  {prod.badge}
                </span>

                {/* Executive Packs Brand Logo Badge on Industry Reference Cards */}
                {!prod.image.startsWith('/products/ep/') && (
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
                )}

                {/* Quick View Pill */}
                <div className="absolute bottom-2 left-2.5 flex justify-start opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-[#011C6B]/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs shadow-sm flex items-center gap-1">
                    <Eye className="w-3 h-3 text-[#3CD4FB]" /> Quick Specs
                  </span>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#041238] leading-snug line-clamp-2">
                    {prod.name}
                  </h3>
                  <div className="flex items-baseline justify-between mt-1.5">
                    <span className="font-mono text-xs sm:text-sm font-extrabold text-[#0039A2]">
                      MOQ: {prod.moq} pcs
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      {prod.leadTime || '5-7 Days'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <Link
                    href={`/order?productId=${prod.id}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-xs whitespace-nowrap"
                  >
                    <span>Configure & Order</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveModalProduct(prod)}
                    className="w-full py-1.5 px-2 text-slate-600 hover:text-[#0039A2] text-[11px] font-semibold text-center block transition hover:bg-[#EEF4FF] rounded-lg whitespace-nowrap"
                  >
                    Quick View &amp; Specs
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dedicated Full-Width Industrial Custom Quote Studio Section */}
        <div id="quote-studio" className="scroll-mt-24 mb-16 sm:mb-20">
          <CustomQuoteStudio 
            initialProduct={categoryMeta?.name} 
            initialCategory={categoryMeta?.group} 
          />
        </div>

        {/* Manufacturing Materials Guide Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm mb-16">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0058D4] block mb-1">
              Engineering & Material Standards
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#041238] tracking-tight">
              Materials Used in {categoryMeta?.name}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Every box is produced from sustainably harvested FSC-certified paperboard meeting rigorous commercial strength standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(categoryMeta?.materials || ['Virgin Kraft', 'SBS Bleached Paperboard', 'E-Flute Fluting', 'Rigid Greyboard']).map((mat, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#F5F8FF] border border-slate-200/80">
                <div className="w-8 h-8 rounded-lg bg-[#E6F4FF] text-[#0039A2] flex items-center justify-center mb-2.5">
                  <Layers className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-[#041238]">{mat}</h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  Engineered for maximum rigidity, puncture resistance, and seamless ink adhesion.
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="bg-gradient-to-br from-[#011C6B] to-[#000A45] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-[#1E3A8A]/70 text-center space-y-4 mb-20 sm:mb-28">
          <span className="text-xs font-mono font-bold text-[#3CD4FB] uppercase tracking-widest bg-[#000A45]/80 px-3 py-1 rounded-full border border-[#3CD4FB]/35">
            DIRECT MANUFACTURER GUARANTEE
          </span>
          
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-xl mx-auto">
            Ready to order {categoryMeta?.name?.toLowerCase().startsWith('custom') ? categoryMeta?.name : `custom ${categoryMeta?.name}`}?
          </h3>
          
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Receive a free 1:1 CAD dieline proof and digital 3D mockup before volume production begins.
          </p>
          <div className="pt-2 flex justify-center">
            <Link
              href="/order"
              className="px-8 py-3.5 rounded-full bg-[#3CD4FB] hover:bg-[#6BE0FC] text-[#020B2D] font-extrabold text-xs uppercase tracking-wider transition shadow-lg shadow-[#3CD4FB]/25 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Start Your Custom Order</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>

      </main>

      <Footer />

      {/* Modal Popup for any active box */}
      <CategoryModal product={activeModalProduct} onClose={() => setActiveModalProduct(null)} />
    </div>
  );
}
