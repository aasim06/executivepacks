'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  preloadImageAsPngBlob,
  copyImageBlobToClipboard,
  triggerOrderWhatsAppMediaDispatch,
  buildBoxPreviewUrl,
} from '@/lib/whatsappMediaHelper';
import DielineStudio from '@/components/DielineStudio';
import {
  mapCategoryToDielineId,
  convertToMm,
  convertFromMm,
} from '@/lib/dielineEngine';
import { 
  Sparkles, 
  Upload, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  Ruler, 
  Clock, 
  Send, 
  FileText, 
  Printer, 
  ArrowRight,
  PackageCheck,
  Check,
  X,
  Plus,
  Minus,
  Crown,
  Box,
  Truck,
  Sparkle
} from 'lucide-react';

interface QuoteStudioProps {
  initialProduct?: string;
  initialProductId?: string;
  initialImage?: string;
  initialCategory?: string;
  className?: string;
}

const BOX_STYLES = [
  { id: 'folding-carton', name: 'Straight-Tuck Carton', desc: 'Standard retail tuck packaging for food, beauty & electronics', productId: 'medicine-tuck-pharma-box', image: '/products/ep/medicine-3.jpg' },
  { id: 'auto-bottom', name: 'Auto-Lock Bottom Box', desc: 'Pre-glued 1-2-3 snap base for high-speed assembly & heavier weight', productId: 'electronics-vertical-euro-box', image: '/products/ep/electric-1.jpg' },
  { id: 'corrugated-mailer', name: 'Roll-End Mailer (RETF)', desc: 'Crush-resistant e-commerce subscription box with dust flaps', productId: 'electronics-wide-euro-box', image: '/products/ep/electric-2.jpg' },
  { id: 'rigid-setup', name: 'Luxury Rigid Setup Box', desc: 'Dense 2mm chipboard with magnetic flap or slide drawer', productId: 'rigid-magnetic-flip-box', image: '/products/ep/rigid-1.jpg' },
  { id: 'gable-handle', name: 'Gable Handle Box', desc: 'Handle-top takeout & promotional gift carrier', productId: 'bakery-gable-carry-box', image: '/products/ep/bakery-6.jpg' },
  { id: 'counter-display', name: 'Counter POP Display', desc: 'Retail point-of-sale display tray with pop-up header', productId: 'medicine-counter-display-box', image: '/products/ep/medicine-4.jpg' },
];

const BOARD_MATERIALS = [
  { 
    id: 'eco-kraft', 
    name: 'Virgin Eco Brown Kraft', 
    badge: '100% Recycled', 
    desc: 'Unbleached rustic brown kraft with high tensile tear strength.' 
  },
  { 
    id: 'sbs-bleached', 
    name: 'SBS Virgin Bleached Board', 
    badge: 'Ultra-White', 
    desc: 'Pure white coated paperboard engineered for razor-sharp CMYK printing.' 
  },
  { 
    id: 'corrugated-eflute', 
    name: 'Corrugated E/B-Flute', 
    badge: 'Crush-Proof', 
    desc: 'Fluted shock-absorbing core for parcels, mailers & heavy bottles.' 
  },
  { 
    id: 'rigid-greyboard', 
    name: 'Luxury Rigid Greyboard', 
    badge: 'High-End VIP', 
    desc: 'Dense 1.5mm - 2.5mm solid chipboard core wrapped in art paper.' 
  },
  { 
    id: 'metallic-foilboard', 
    name: 'Met-PET Foilboard', 
    badge: 'Mirror Sheen', 
    desc: 'Reflective silver, gold or holographic rainbow metallic backing.' 
  },
];

const THICKNESS_OPTIONS = [
  { label: '14pt / 300 GSM', sub: 'Lightweight Retail' },
  { label: '16pt / 350 GSM', sub: 'Industry Standard' },
  { label: '18pt / 400 GSM', sub: 'Heavy Duty Retail' },
  { label: '24pt / 450 GSM', sub: 'Double Thick Duplex' },
  { label: '1.5mm Rigid Core', sub: 'Setup Gift Box' },
  { label: '2.0mm Heavy Rigid', sub: 'Ultra-Luxury Core' },
];

const FINISH_EMBELLISHMENTS = [
  { id: 'cmyk-standard', name: 'Full CMYK Offset Print', extra: 'Full-Color Print' },
  { id: 'soft-touch', name: 'Soft-Touch Velvet Matte', extra: 'Smooth Velvet Coat' },
  { id: 'gold-foil', name: 'Gold Hot Foil Stamping', extra: 'Metallic Foil Sheen' },
  { id: 'spot-uv', name: 'Raised Tactile Spot UV', extra: 'Gloss Logo Highlight' },
  { id: 'emboss', name: '3D Blind Embossing', extra: 'Raised Logo Relief' },
  { id: 'plain', name: 'Plain / Unprinted Kraft', extra: 'Natural Raw Board' },
];

const QUANTITY_TIERS = [250, 500, 1000, 2500, 5000, 10000];

export default function CustomQuoteStudio({ 
  initialProduct = 'Custom Manufactured Packaging Box', 
  initialProductId,
  initialImage,
  initialCategory = 'Custom Packaging', 
  className = '' 
}: QuoteStudioProps) {
  
  // Dimensions & Unit
  const [unit, setUnit] = useState<'inches' | 'mm' | 'cm'>('inches');
  const [length, setLength] = useState<string>('8.5');
  const [width, setWidth] = useState<string>('5.5');
  const [depth, setDepth] = useState<string>('3.0');

  // Specifications
  const [selectedStyle, setSelectedStyle] = useState<string>('corrugated-mailer');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('sbs-bleached');
  const [selectedThickness, setSelectedThickness] = useState<string>('16pt / 350 GSM');
  const [selectedFinish, setSelectedFinish] = useState<string>('cmyk-standard');
  const [quantity, setQuantity] = useState<number>(1000);
  const [turnaround, setTurnaround] = useState<'standard' | 'rush'>('standard');

  // Business / Contact Details
  const [fullName, setFullName] = useState<string>('');
  const [businessEmail, setBusinessEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [company, setCompany] = useState<string>('');
  const [cityCountry, setCityCountry] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [artworkFile, setArtworkFile] = useState<{ name: string; size: string } | null>(null);

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [quoteId, setQuoteId] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');
  const [showCadBlueprint, setShowCadBlueprint] = useState<boolean>(false);
  const cachedPngBlobRef = useRef<Blob | null>(null);

  const selectedStyleMeta = BOX_STYLES.find(s => s.id === selectedStyle) || BOX_STYLES[2];
  const activeProductId = initialProductId || selectedStyleMeta.productId;
  const activeProductImage = initialImage || selectedStyleMeta.image;

  useEffect(() => {
    let cancelled = false;
    cachedPngBlobRef.current = null;
    preloadImageAsPngBlob(activeProductImage).then((blob) => {
      if (!cancelled && blob) cachedPngBlobRef.current = blob;
    });
    return () => {
      cancelled = true;
    };
  }, [activeProductImage]);

  // Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        setErrorText('File size exceeds 25MB limit.');
        return;
      }
      setArtworkFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
      setErrorText('');
    }
  };

  // Direct WhatsApp URL Builder (No Prices)
  const buildStudioOrderText = (id?: string) => {
    const styleName = selectedStyleMeta.name || selectedStyle;
    const matName = BOARD_MATERIALS.find(m => m.id === selectedMaterial)?.name || selectedMaterial;
    const finName = FINISH_EMBELLISHMENTS.find(f => f.id === selectedFinish)?.name || selectedFinish;
    const boxPhotoUrl = buildBoxPreviewUrl(activeProductId);
    return [
      `Assalam-o-Alaikum Executive Packs! New Custom Packaging Order:`,
      id ? `- Order Ref: #${id}` : null,
      `- Product: ${initialProduct}`,
      `- Style: ${styleName}`,
      `- Dimensions: ${length} × ${width} × ${depth} ${unit}`,
      `- Board: ${matName} (${selectedThickness})`,
      `- Finish: ${finName}`,
      `- Quantity: ${quantity.toLocaleString()} pcs`,
      `- Production Speed: ${turnaround === 'rush' ? 'Rush Dispatch (3-5 Days)' : 'Standard (6-8 Days)'}`,
      fullName.trim() ? `- Name: ${fullName.trim()}` : null,
      phone.trim() ? `- Phone / WhatsApp: ${phone.trim()}` : null,
      company.trim() ? `- Brand: ${company.trim()}` : null,
      businessEmail.trim() ? `- Email: ${businessEmail.trim()}` : null,
      artworkFile ? `- Artwork File: ${artworkFile.name}` : null,
      message.trim() ? `- Notes: ${message.trim()}` : null,
      `- Box Photo: ${boxPhotoUrl}`,
      `Please confirm on WhatsApp!`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const buildStudioWhatsAppUrl = (id?: string) =>
    `https://wa.me/923373714845?text=${encodeURIComponent(buildStudioOrderText(id))}`;

  // Form Submit Handler -> Opens WhatsApp directly + logs record
  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!fullName.trim() || !phone.trim()) {
      setErrorText('Please enter your Full Name and Phone / WhatsApp number.');
      return;
    }

    const generatedId = `EP-QT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderText = buildStudioOrderText(generatedId);
    const waUrl = `https://wa.me/923373714845?text=${encodeURIComponent(orderText)}`;

    void copyImageBlobToClipboard(cachedPngBlobRef.current, activeProductImage);
    triggerOrderWhatsAppMediaDispatch({
      productImage: activeProductImage,
      caption: orderText,
    });

    if (typeof window !== 'undefined') {
      const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!popup) {
        window.location.href = waUrl;
      }
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setQuoteId(generatedId);

      // Save to shared quote database
      if (typeof window !== 'undefined') {
        try {
          const quotes = JSON.parse(localStorage.getItem('executive_b2b_quotes_v1') || '[]');
          const newRecord = {
            id: generatedId,
            createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            name: fullName.trim(),
            company: company.trim() || `${fullName.trim()}'s Business`,
            email: businessEmail.trim() || 'Sent via WhatsApp',
            phone: phone.trim(),
            cityCountry: cityCountry.trim() || 'Pakistan',
            productName: initialProduct,
            category: initialCategory,
            style: BOX_STYLES.find(s => s.id === selectedStyle)?.name || selectedStyle,
            material: BOARD_MATERIALS.find(m => m.id === selectedMaterial)?.name || selectedMaterial,
            thickness: selectedThickness,
            finish: FINISH_EMBELLISHMENTS.find(f => f.id === selectedFinish)?.name || selectedFinish,
            dimensions: `${length} × ${width} × ${depth} ${unit}`,
            quantity,
            turnaround: turnaround === 'rush' ? 'Rush (3-5 Days)' : 'Standard (6-8 Days)',
            artworkName: artworkFile?.name || 'No file uploaded',
            message: message.trim() || 'Direct WhatsApp custom packaging order.',
            status: 'Sent on WhatsApp',
          };
          localStorage.setItem('executive_b2b_quotes_v1', JSON.stringify([newRecord, ...quotes]));
        } catch (err) {
          console.error('Failed to save quote inquiry:', err);
        }
      }

      setIsSubmitting(false);
      setIsSuccess(true);
    }, 350);
  };

  return (
    <section id="custom-quote-studio" className={`relative rounded-3xl sm:rounded-[36px] bg-gradient-to-br from-[#021245] via-[#011C6B] to-[#000A45] text-white p-6 sm:p-10 lg:p-12 shadow-2xl border border-[#1E3A8A]/70 overflow-hidden ${className}`}>
      
      {/* Background Ambient Glows */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#0058D4]/25 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#3CD4FB]/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Studio Header */}
      <div className="max-w-4xl mx-auto text-center mb-10 sm:mb-14 relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#3CD4FB]/15 text-[#3CD4FB] text-xs font-mono font-bold tracking-wider uppercase border border-[#3CD4FB]/35 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#3CD4FB]" />
          <span>Custom Packaging Order Studio</span>
        </div>
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
          Configure &amp; Order Custom Packaging on WhatsApp
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-3 max-w-2xl mx-auto leading-relaxed">
          Configure exact structural dimensions, certified sustainable board grades, luxury embellishments, and order quantities. Submit to send your complete box specs straight to our WhatsApp production desk.
        </p>
      </div>

      {isSuccess ? (
        /* SUCCESS CONFIRMATION RECEIPT */
        <div className="max-w-2xl mx-auto bg-[#061852]/90 rounded-3xl p-6 sm:p-10 border border-[#1E3A8A] text-center space-y-4 animate-fade-in relative z-10 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>

          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            Order Dispatched to WhatsApp
          </span>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            Order #{quoteId} Ready on WhatsApp!
          </h3>

          <p className="text-xs sm:text-sm text-slate-200 max-w-md mx-auto leading-relaxed">
            Thank you, <strong className="text-white">{fullName}</strong>. Your custom box configuration has been prepared for our WhatsApp production team. If WhatsApp did not open automatically, click the button below.
          </p>

          {/* Receipt Specs Summary */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#000A45]/80 border border-[#1E3A8A]/80 text-left text-xs space-y-2 font-medium">
            <div className="flex justify-between text-slate-300">
              <span>Box Format:</span>
              <span className="font-bold text-white">{BOX_STYLES.find(s => s.id === selectedStyle)?.name}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Board Grade:</span>
              <span className="font-bold text-white">{BOARD_MATERIALS.find(m => m.id === selectedMaterial)?.name}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Custom Dimensions:</span>
              <span className="font-mono font-bold text-[#3CD4FB]">{length} × {width} × {depth} {unit}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Quantity:</span>
              <span className="font-mono font-bold text-white">{quantity.toLocaleString()} units</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/15 text-sm font-bold text-white">
              <span>Order Channel:</span>
              <span className="font-mono text-[#25D366]">Direct Factory WhatsApp</span>
            </div>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildStudioWhatsAppUrl(quoteId)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20b858] text-white font-bold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Open WhatsApp Order</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => {
                setIsSuccess(false);
                setFullName('');
                setBusinessEmail('');
                setMessage('');
                setArtworkFile(null);
              }}
              className="w-full sm:w-auto px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-slate-200 text-xs font-semibold transition whitespace-nowrap shrink-0"
            >
              Configure Another Box
            </button>
          </div>
        </div>
      ) : (
        /* MAIN INTERACTIVE STUDIO (2 Columns) */
        <form onSubmit={handleQuoteSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start relative z-10">
          
          {/* LEFT 7-8 COLUMNS: Interactive Specification Stages */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            
            {/* STAGE 1: Box Architecture & Style */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center">
                  1
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    Select Box Dieline Architecture
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Choose folding mechanism, structural closure, and assembly format
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BOX_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={`p-3.5 rounded-2xl text-left border transition relative active:scale-[0.98] ${
                      selectedStyle === style.id
                        ? 'border-[#3CD4FB] bg-[#0058D4]/30 shadow-sm'
                        : 'border-[#1E3A8A]/60 bg-[#011142]/70 hover:bg-[#0039A2]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-bold ${selectedStyle === style.id ? 'text-[#3CD4FB]' : 'text-slate-100'}`}>
                        {style.name}
                      </span>
                      {selectedStyle === style.id && (
                        <CheckCircle2 className="w-4 h-4 text-[#3CD4FB] shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-300/80 line-clamp-1">
                      {style.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* STAGE 2: Custom Dimensions with Unit Toggles */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">
                      Enter Exact Dimensions (L × W × D)
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      Standard or bespoke sizes tailored to your inner contents
                    </p>
                  </div>
                </div>

                {/* Unit Toggles */}
                <div className="flex p-0.5 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-xs font-bold shrink-0">
                  {(['inches', 'mm', 'cm'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[10px] transition whitespace-nowrap ${
                        unit === u
                          ? 'bg-[#3CD4FB] text-[#020B2D] font-extrabold shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Dimensional Numeric Inputs */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-[#000A45]/80 border border-[#1E3A8A]">
                  <span className="text-[10px] font-mono font-bold text-[#3CD4FB] uppercase tracking-wider block mb-1">
                    Length (L)
                  </span>
                  <div className="flex items-center">
                    <input
                      type="number"
                      step={0.1}
                      min={1}
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className="w-full bg-transparent text-white font-mono text-base sm:text-lg font-black focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400 font-mono">{unit}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#000A45]/80 border border-[#1E3A8A]">
                  <span className="text-[10px] font-mono font-bold text-[#3CD4FB] uppercase tracking-wider block mb-1">
                    Width (W)
                  </span>
                  <div className="flex items-center">
                    <input
                      type="number"
                      step={0.1}
                      min={1}
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      className="w-full bg-transparent text-white font-mono text-base sm:text-lg font-black focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400 font-mono">{unit}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#000A45]/80 border border-[#1E3A8A]">
                  <span className="text-[10px] font-mono font-bold text-[#3CD4FB] uppercase tracking-wider block mb-1">
                    Depth (D)
                  </span>
                  <div className="flex items-center">
                    <input
                      type="number"
                      step={0.1}
                      min={0.5}
                      value={depth}
                      onChange={(e) => setDepth(e.target.value)}
                      className="w-full bg-transparent text-white font-mono text-base sm:text-lg font-black focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400 font-mono">{unit}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                <span className="text-[11px] text-slate-300">
                  Total Interior Volume: <strong className="text-white font-mono">{(parseFloat(length) * parseFloat(width) * parseFloat(depth) || 0).toFixed(1)} cu. {unit}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCadBlueprint((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3CD4FB]/15 hover:bg-[#3CD4FB]/25 text-[#3CD4FB] border border-[#3CD4FB]/40 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                >
                  <Ruler className="w-3.5 h-3.5 shrink-0" />
                  <span>{showCadBlueprint ? 'Hide CAD Drawing (mm)' : 'Preview CAD Drawing (mm)'}</span>
                </button>
              </div>

              {showCadBlueprint && (
                <div className="mt-4 rounded-2xl bg-[#F4F7FB] text-[#041238] p-3 sm:p-4 border border-[#3CD4FB]/40">
                  <DielineStudio
                    compact
                    initialCategory={mapCategoryToDielineId(initialCategory, selectedStyleMeta.productId)}
                    initialL={convertToMm(parseFloat(length) || 200, unit)}
                    initialW={convertToMm(parseFloat(width) || 140, unit)}
                    initialH={convertToMm(parseFloat(depth) || 85, unit)}
                    onApplyDimensions={(dimsStr) => {
                      const matches = dimsStr.match(/\d+/g);
                      if (matches && matches.length >= 3) {
                        setLength(convertFromMm(Number(matches[0]), unit));
                        setWidth(convertFromMm(Number(matches[1]), unit));
                        setDepth(convertFromMm(Number(matches[2]), unit));
                      }
                      setShowCadBlueprint(false);
                    }}
                  />
                </div>
              )}
            </div>

            {/* STAGE 3: Material & Board Grade */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center">
                  3
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    Certified Board Material & Thickness
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Select FSC-certified sustainable cardstock & caliper ratings
                  </p>
                </div>
              </div>

              {/* Material Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                {BOARD_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setSelectedMaterial(mat.id)}
                    className={`p-3 rounded-2xl text-left border transition relative active:scale-[0.98] ${
                      selectedMaterial === mat.id
                        ? 'border-[#3CD4FB] bg-[#0058D4]/30 shadow-sm'
                        : 'border-[#1E3A8A]/60 bg-[#011142]/70 hover:bg-[#0039A2]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-bold ${selectedMaterial === mat.id ? 'text-[#3CD4FB]' : 'text-slate-100'}`}>
                        {mat.name}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#000A45] text-sky-200 border border-[#1E3A8A]">
                        {mat.badge}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300/80 line-clamp-1">
                      {mat.desc}
                    </p>
                  </button>
                ))}
              </div>

              {/* Caliper / Thickness Chips */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-2">
                  Board Thickness / Weight:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {THICKNESS_OPTIONS.map((th) => (
                    <button
                      key={th.label}
                      type="button"
                      onClick={() => setSelectedThickness(th.label)}
                      className={`p-2.5 rounded-xl border text-left transition whitespace-nowrap ${
                        selectedThickness === th.label
                          ? 'border-[#3CD4FB] bg-[#0058D4]/35 text-white font-bold'
                          : 'border-[#1E3A8A]/60 bg-[#011142]/70 text-slate-200 hover:bg-[#0039A2]/40'
                      }`}
                    >
                      <span className="block text-[11px] sm:text-xs font-bold truncate">{th.label}</span>
                      <span className="block text-[9px] text-slate-300/80 truncate">{th.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* STAGE 4: Printing & Luxury Embellishments */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center shrink-0">
                  4
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    Printing & Luxury Finish Embellishments
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    High-definition Heidelberg CMYK offset, metallic hot foils & tactile varnishes
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {FINISH_EMBELLISHMENTS.map((fin) => (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => setSelectedFinish(fin.id)}
                    className={`p-3 rounded-2xl text-left border transition whitespace-nowrap ${
                      selectedFinish === fin.id
                        ? 'border-[#3CD4FB] bg-[#0058D4]/35 text-white font-bold shadow-sm'
                        : 'border-[#1E3A8A]/60 bg-[#011142]/70 hover:bg-[#0039A2]/40 text-slate-200'
                    }`}
                  >
                    <span className="block text-[11px] sm:text-xs font-bold truncate">{fin.name}</span>
                    <span className="block text-[10px] text-[#3CD4FB] font-mono mt-0.5 truncate">{fin.extra}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* STAGE 5: Quantity & Production Speed */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md">
              <div className="flex items-center justify-between mb-4 gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center shrink-0">
                    5
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">
                      Manufacturing Batch Quantity
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      Select how many custom packaging boxes you need
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 whitespace-nowrap shrink-0">
                  Direct Factory Order
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
                {QUANTITY_TIERS.map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setQuantity(qty)}
                    className={`py-2.5 px-2 rounded-xl text-center border font-mono transition ${
                      quantity === qty
                        ? 'border-[#3CD4FB] bg-[#3CD4FB] text-[#020B2D] font-black shadow-md'
                        : 'border-[#1E3A8A]/70 bg-[#011142]/80 text-slate-200 hover:bg-[#0039A2]/50'
                    }`}
                  >
                    <span className="block text-xs font-bold">{qty.toLocaleString()}</span>
                    <span className="block text-[9px] opacity-75">pcs</span>
                  </button>
                ))}
              </div>

              {/* Turnaround Speed */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-2">
                <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">Production Speed:</span>
                <button
                  type="button"
                  onClick={() => setTurnaround('standard')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap shrink-0 ${
                    turnaround === 'standard'
                      ? 'border-[#3CD4FB] bg-[#0058D4]/40 text-[#3CD4FB]'
                      : 'border-[#1E3A8A] bg-[#011142] text-slate-300'
                  }`}
                >
                  Standard (6-8 Business Days)
                </button>
                <button
                  type="button"
                  onClick={() => setTurnaround('rush')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap shrink-0 ${
                    turnaround === 'rush'
                      ? 'border-[#3CD4FB] bg-[#0058D4]/40 text-[#3CD4FB]'
                      : 'border-[#1E3A8A] bg-[#011142] text-slate-300'
                  }`}
                >
                  ⚡ Rush Dispatch (3-5 Days)
                </button>
              </div>
            </div>

            {/* STAGE 6: Artwork Upload & Business Details */}
            <div className="bg-[#061852]/75 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1E3A8A]/70 shadow-md space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-7 h-7 rounded-full bg-[#3CD4FB] text-[#020B2D] font-mono text-xs font-black flex items-center justify-center shrink-0">
                  6
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    Artwork Upload &amp; Direct WhatsApp Dispatch
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Enter your name and WhatsApp number — submitting sends everything straight to our WhatsApp desk
                  </p>
                </div>
              </div>

              {/* Drag & Drop File Upload */}
              <label className="border-2 border-dashed border-[#1E3A8A] hover:border-[#3CD4FB] rounded-2xl p-4 text-center cursor-pointer transition block bg-[#000A45]/60">
                <Upload className="w-6 h-6 text-[#3CD4FB] mx-auto mb-1" />
                <span className="text-xs font-bold text-white block">
                  {artworkFile ? `✓ ${artworkFile.name} (${artworkFile.size}) Attached` : 'Click to Upload Packaging Logo or Dieline Artwork (Optional)'}
                </span>
                <span className="text-[10px] text-slate-300 block mt-0.5">
                  Accepts PDF, AI, PSD, PNG, SVG (Up to 25MB) • Free Design Help Available
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf,.ai,.psd,.svg"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {/* Contact Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Asim Ameer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3CD4FB] placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 337 3714845"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3CD4FB] placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1">
                    Business Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    placeholder="name@company.com (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3CD4FB] placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1">
                    Company / Brand Name
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Executive Goods Ltd"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#3CD4FB] placeholder:text-slate-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1">
                    Special Dieline Notes / Packaging Requirements
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter special features such as custom die-cut windows, interior compartments, embossing locations..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#000A45] border border-[#1E3A8A] text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#3CD4FB] placeholder:text-slate-400 resize-none"
                  ></textarea>
                </div>
              </div>

            </div>

          </div>

          {/* RIGHT 4-5 COLUMNS: Sticky Custom Spec Matrix -> Direct to WhatsApp */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-20 space-y-6">
            
            {/* Specification Summary Card */}
            <div className="bg-[#031240]/95 rounded-3xl p-6 sm:p-7 border border-[#1E3A8A] shadow-2xl space-y-5">
              
              <div className="pb-3 border-b border-white/15 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#3CD4FB] font-bold uppercase tracking-wider block">
                    CUSTOM SPECIFICATION MATRIX
                  </span>
                  <h4 className="text-sm font-extrabold text-white">
                    Direct WhatsApp Order Summary
                  </h4>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#25D366] animate-pulse"></div>
              </div>

              {/* Active Box Pill */}
              <div className="p-3 rounded-2xl bg-[#000A45]/90 border border-[#1E3A8A] space-y-1">
                <span className="text-[10px] text-slate-300 uppercase tracking-wider block">Target Box Model:</span>
                <span className="text-xs font-bold text-white block truncate">{initialProduct}</span>
                <span className="text-[11px] font-mono text-[#3CD4FB] block">
                  {length} × {width} × {depth} {unit} • {selectedThickness}
                </span>
              </div>

              {/* Spec Summary List (No Prices) */}
              <div className="space-y-2.5 text-xs py-2 border-b border-white/15 font-medium">
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Box Structure</span>
                  <span className="font-bold text-white text-right truncate max-w-[160px]">
                    {BOX_STYLES.find(s => s.id === selectedStyle)?.name}
                  </span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Board Grade</span>
                  <span className="font-bold text-white text-right truncate max-w-[160px]">
                    {BOARD_MATERIALS.find(m => m.id === selectedMaterial)?.name}
                  </span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Surface Finish</span>
                  <span className="font-bold text-white text-right truncate max-w-[160px]">
                    {FINISH_EMBELLISHMENTS.find(f => f.id === selectedFinish)?.name}
                  </span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Batch Quantity</span>
                  <span className="font-mono text-white font-bold">{quantity.toLocaleString()} pcs</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Digital CAD Proof</span>
                  <span className="text-[#3CD4FB] font-bold">FREE Included</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Turnaround Lead Time</span>
                  <span className="text-slate-100 font-semibold">
                    {turnaround === 'rush' ? '3-5 Business Days' : '6-8 Business Days'}
                  </span>
                </div>
              </div>

              {/* Direct WhatsApp Info */}
              <div>
                <span className="text-[11px] font-extrabold text-slate-300 uppercase tracking-wider block">
                  Instant Handoff:
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="font-mono text-lg sm:text-xl font-black text-emerald-400">
                    WhatsApp Factory Desk
                  </span>
                </div>
              </div>

              {errorText && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  ⚠️ {errorText}
                </div>
              )}

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20b858] disabled:bg-slate-700 text-white font-black text-xs uppercase tracking-wider transition shadow-xl shadow-emerald-950/30 flex items-center justify-center gap-2 active:scale-95 cursor-pointer whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"></span>
                    <span>Opening WhatsApp...</span>
                  </>
                ) : (
                  <>
                    <span>Send Order to WhatsApp</span>
                    <Send className="w-3.5 h-3.5 shrink-0" />
                  </>
                )}
              </button>

              {/* Trust Certifications */}
              <div className="space-y-1.5 pt-1 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>Free 1:1 CAD Dieline Proof before manufacturing</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                  <span>Direct factory response within minutes on WhatsApp</span>
                </div>
              </div>

            </div>

          </div>

        </form>
      )}

    </section>
  );
}
