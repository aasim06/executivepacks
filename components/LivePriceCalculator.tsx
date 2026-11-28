'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PackageCheck, Sparkles, CheckCircle, ArrowRight, Ruler, MessageCircle } from 'lucide-react';
import {
  preloadImageAsPngBlob,
  copyImageBlobToClipboard,
  triggerOrderWhatsAppMediaDispatch,
  buildBoxPreviewUrl,
} from '@/lib/whatsappMediaHelper';

const CATEGORY_MODELS: Record<string, { name: string; productId: string; image: string }> = {
  'home-kitchen': {
    name: 'Home & Kitchen Gable Box',
    productId: 'bakery-gable-carry-box',
    image: '/products/ep/bakery-6.jpg',
  },
  ecommerce: {
    name: 'E-Commerce Corrugated Mailer',
    productId: 'electronics-wide-euro-box',
    image: '/products/ep/electric-2.jpg',
  },
  cartons: {
    name: 'Heavy-Duty 5-Ply Corrugated Box',
    productId: 'electronics-tall-handle-box',
    image: '/products/ep/electric-3.jpg',
  },
  'jars-bottles': {
    name: 'Rigid Cylinder Tube with Foam',
    productId: 'rigid-two-piece-box',
    image: '/products/ep/rigid-2.jpg',
  },
  wooden: {
    name: 'Artisan Solid Pine Crate',
    productId: 'rigid-magnetic-flip-box',
    image: '/products/ep/rigid-1.jpg',
  },
  thermocool: {
    name: 'ThermoCool EPS Thermal Box',
    productId: 'medicine-counter-display-box',
    image: '/products/ep/medicine-4.jpg',
  },
};

const FINISH_LABELS: Record<'plain' | '1color' | 'fullcmyk' | 'goldfoil', string> = {
  plain: 'Plain Kraft',
  '1color': '1-Color Stamp',
  fullcmyk: 'Full CMYK',
  goldfoil: 'Metallic Foil',
};

export default function LivePriceCalculator() {
  const [selectedCat, setSelectedCat] = useState<string>('ecommerce');
  const [length, setLength] = useState<number>(280);
  const [width, setWidth] = useState<number>(190);
  const [height, setHeight] = useState<number>(90);
  const [quantity, setQuantity] = useState<number>(1000);
  const [printFinish, setPrintFinish] = useState<'plain' | '1color' | 'fullcmyk' | 'goldfoil'>('fullcmyk');
  const cachedPngBlobRef = useRef<Blob | null>(null);

  const catData = CATEGORY_MODELS[selectedCat] || CATEGORY_MODELS.ecommerce;

  useEffect(() => {
    let cancelled = false;
    cachedPngBlobRef.current = null;
    preloadImageAsPngBlob(catData.image).then((blob) => {
      if (!cancelled && blob) cachedPngBlobRef.current = blob;
    });
    return () => {
      cancelled = true;
    };
  }, [catData.image]);

  const orderCaption = `Assalam-o-Alaikum Executive Packs! I want to place a custom packaging order:\n- Box Model: ${catData.name}\n- Dimensions: ${length} × ${width} × ${height} mm\n- Quantity: ${quantity.toLocaleString()} pcs\n- Finish: ${FINISH_LABELS[printFinish]}\n- Box Photo: ${buildBoxPreviewUrl(catData.productId)}\nPlease confirm my order on WhatsApp.`;

  const whatsappDirectUrl = `https://wa.me/923373714845?text=${encodeURIComponent(orderCaption)}`;

  const fullOrderHref = `/order?productId=${encodeURIComponent(catData.productId)}&qty=${quantity}&dims=${encodeURIComponent(
    `${length}mm × ${width}mm × ${height}mm`
  )}&finish=${
    printFinish === 'plain' ? 'kraft' : printFinish === '1color' ? 'black' : printFinish === 'fullcmyk' ? 'white' : 'goldfoil'
  }`;

  return (
    <section id="quote-section" className="py-10 sm:py-24 bg-[#EEF4FF] border-t border-slate-200/80 relative overflow-hidden">
      {/* Decorative Royal-Cyan Glow */}
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-[#3CD4FB]/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#BAE6FD] text-[#0039A2] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2.5 shadow-xs whitespace-nowrap">
            <PackageCheck className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
            <span>Quick Box Builder</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#041238] tracking-tight">
            Customize Size, Quantity &amp; Order on WhatsApp
          </h2>
          <p className="text-xs sm:text-base text-slate-600 mt-2 sm:mt-3 font-medium px-2">
            Select a packaging style, adjust your box dimensions and quantity, and send your order directly to WhatsApp in one tap.
          </p>
        </div>

        {/* Main Interactive Configurator Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xl shadow-[#001C6B]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Sliders & Controls (7 cols) */}
          <div className="p-4 sm:p-8 lg:p-10 lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200">
            <div>
              
              {/* 1. Category Switcher */}
              <div className="mb-6 sm:mb-8">
                <label className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  1. Select Packaging Category:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
                  {Object.entries(CATEGORY_MODELS).map(([key, item]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedCat(key)}
                      className={`px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl text-xs font-bold text-left transition border active:scale-95 whitespace-nowrap ${
                        selectedCat === key
                          ? 'bg-[#0039A2] text-white border-[#0039A2] shadow-xs'
                          : 'bg-[#F5F8FF] text-slate-700 border-slate-200 hover:bg-[#E6F4FF]'
                      }`}
                    >
                      <span className="block truncate">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Custom Dimensions Sliders */}
              <div className="mb-6 sm:mb-8 p-3.5 sm:p-5 rounded-2xl bg-[#F5F8FF] border border-slate-200/90">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#0058D4] shrink-0" /> Dimensions (L × W × H):
                  </span>
                  <span className="font-mono text-[11px] sm:text-xs font-extrabold text-[#0039A2] bg-[#E6F4FF] px-2.5 py-0.5 rounded-full border border-[#BAE6FD] whitespace-nowrap shrink-0">
                    {length}×{width}×{height} mm
                  </span>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {/* Length */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Length: {length} mm</span>
                      <span className="text-slate-400">100 - 800 mm</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="800"
                      step="10"
                      value={length}
                      onChange={(e) => setLength(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0058D4]"
                    />
                  </div>

                  {/* Width */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Width: {width} mm</span>
                      <span className="text-slate-400">80 - 600 mm</span>
                    </div>
                    <input
                      type="range"
                      min="80"
                      max="600"
                      step="10"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0058D4]"
                    />
                  </div>

                  {/* Height */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Height: {height} mm</span>
                      <span className="text-slate-400">50 - 500 mm</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="500"
                      step="5"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0058D4]"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Quantity Slider */}
              <div className="mb-6 sm:mb-8">
                <div className="flex justify-between items-center gap-2 mb-2">
                  <label className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
                    3. Order Quantity:
                  </label>
                  <span className="font-mono text-xs sm:text-sm font-extrabold text-[#041238] bg-[#EEF4FF] px-2.5 py-0.5 rounded-full border border-[#BAE6FD] whitespace-nowrap shrink-0">
                    {quantity.toLocaleString()} pcs
                  </span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="10000"
                  step="100"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#011C6B]"
                />
                <div className="flex justify-between text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-1">
                  <span>100 pcs</span>
                  <span>1,000 pcs</span>
                  <span>5,000 pcs</span>
                  <span>10,000+ pcs</span>
                </div>
              </div>

              {/* 4. Print Finish Selector */}
              <div>
                <label className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  4. Branding &amp; Surface Finish:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                  {[
                    { id: 'plain', label: 'Plain Kraft', desc: 'No Print' },
                    { id: '1color', label: '1-Color Stamp', desc: 'Eco Ink' },
                    { id: 'fullcmyk', label: 'Full CMYK', desc: 'Photographic' },
                    { id: 'goldfoil', label: 'Metallic Foil', desc: 'Luxury Finish' },
                  ].map((fin) => (
                    <button
                      key={fin.id}
                      onClick={() => setPrintFinish(fin.id as 'plain' | '1color' | 'fullcmyk' | 'goldfoil')}
                      className={`p-2.5 sm:p-3 rounded-xl text-left border transition active:scale-95 whitespace-nowrap ${
                        printFinish === fin.id
                          ? 'border-[#0058D4] bg-[#E6F4FF] shadow-xs'
                          : 'border-slate-200 bg-[#F5F8FF] hover:bg-[#EEF4FF]'
                      }`}
                    >
                      <span className="block text-xs font-bold text-[#041238] truncate">{fin.label}</span>
                      <span className="block text-[9px] sm:text-[10px] text-slate-500 font-medium truncate">{fin.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Custom Box Summary -> Direct to WhatsApp (No Prices Shown) */}
          <div className="p-5 sm:p-8 lg:p-10 lg:col-span-5 bg-gradient-to-b from-[#0039A2] via-[#011C6B] to-[#000A45] text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/15 gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#3CD4FB] font-bold">
                  Direct Factory Order
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold border border-emerald-400/35 whitespace-nowrap shrink-0">
                  WhatsApp Direct
                </span>
              </div>

              {/* Selected Summary Headline */}
              <div className="my-7">
                <span className="text-xs font-semibold text-sky-200/80 block mb-1">Configured Batch Quantity:</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl sm:text-4xl font-black text-white">
                    {quantity.toLocaleString()}
                  </span>
                  <span className="text-sm font-bold text-sky-200/80 whitespace-nowrap">custom boxes</span>
                </div>
                <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-[#3CD4FB] bg-[#000A45]/60 px-2.5 py-1 rounded-full border border-[#3CD4FB]/40 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Free 1:1 CAD Dieline &amp; Design Help</span>
                </span>
              </div>

              {/* Specification Breakdown */}
              <div className="space-y-3 py-5 border-y border-white/15 text-xs font-medium">
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Selected Model</span>
                  <span className="font-bold text-white text-right truncate max-w-[190px]">{catData.name}</span>
                </div>
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Custom Dimensions</span>
                  <span className="font-mono font-bold text-white whitespace-nowrap">{length} × {width} × {height} mm</span>
                </div>
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Surface Finish</span>
                  <span className="font-bold text-white whitespace-nowrap">{FINISH_LABELS[printFinish]}</span>
                </div>
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Digital CAD Proof</span>
                  <span className="font-bold text-[#3CD4FB] whitespace-nowrap">FREE Included</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-white/15 gap-2">
                  <span>Order Channel</span>
                  <span className="font-mono text-emerald-300 text-xs sm:text-sm whitespace-nowrap">Direct WhatsApp Desk</span>
                </div>
              </div>

              {/* Guarantees */}
              <div className="mt-5 space-y-1.5 text-[11px] text-slate-200/85">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>Your specs go directly to our factory WhatsApp</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>Standard 5–7 business days dispatch time</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-8 space-y-3">
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void copyImageBlobToClipboard(cachedPngBlobRef.current, catData.image);
                  triggerOrderWhatsAppMediaDispatch({
                    productImage: catData.image,
                    caption: orderCaption,
                  });
                }}
                className="w-full py-4 px-4 rounded-full bg-[#25D366] hover:bg-[#20b858] text-white font-black text-xs uppercase tracking-wider text-center transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/30 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Order Directly on WhatsApp</span>
              </a>

              <a
                href={fullOrderHref}
                className="w-full py-3 px-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs text-center transition border border-white/20 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Add Logo &amp; Delivery Address</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
