'use client';

import React, { useState, useMemo, Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { PACKAGING_PRODUCTS, PackagingProduct } from '@/data/categories';
import { INDUSTRY_STYLE_ITEMS, toPackagingProduct } from '@/data/industryCatalog';
import { getStoredProducts } from '@/lib/adminStore';
import {
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
  resolveIndustryStyleItems,
} from '@/lib/homepageCms';
import {
  preloadImageAsPngBlob,
  copyImageBlobToClipboard,
  shareBoxPhotoWithText,
  triggerOrderWhatsAppMediaDispatch,
  buildBoxPreviewUrl,
} from '@/lib/whatsappMediaHelper';
import { getPushCapabilityStatus, subscribeToOrderUpdates } from '@/lib/pwaNotifications';
import BrandLogo from '@/components/BrandLogo';
import DielineStudio from '@/components/DielineStudio';
import { mapCategoryToDielineId, parseDimensionsToMm } from '@/lib/dielineEngine';
import { 
  ArrowLeft, 
  ArrowRight,
  ShieldCheck, 
  CheckCircle2, 
  Upload, 
  Ruler, 
  Sparkles, 
  Check, 
  X,
  Printer,
  ChevronDown,
  MessageCircle,
  Copy,
  Share2,
  Bell
} from 'lucide-react';

function OrderContent() {
  const searchParams = useSearchParams();
  const initialProductId = searchParams.get('productId') || 'bakery-gable-carry-box';
  const paramQty = Number(searchParams.get('qty'));
  const paramDims = searchParams.get('dims');
  const paramFinish = searchParams.get('finish');
  const validInitialFinish = (['kraft', 'black', 'white', 'goldfoil'].includes(paramFinish || '')
    ? paramFinish
    : 'kraft') as 'kraft' | 'black' | 'white' | 'goldfoil';

  const industryProducts = useMemo(() => INDUSTRY_STYLE_ITEMS.map(toPackagingProduct), []);
  const combinedFallbackProducts = useMemo(
    () => [...PACKAGING_PRODUCTS, ...industryProducts],
    [industryProducts]
  );
  const [allProducts, setAllProducts] = useState<PackagingProduct[]>(combinedFallbackProducts);

  // Find product or fallback to first
  const [selectedProduct, setSelectedProduct] = useState<PackagingProduct>(() => {
    return combinedFallbackProducts.find(p => p.id === initialProductId) || PACKAGING_PRODUCTS[0];
  });

  // Load latest stored products from Admin & combine with 25-industry reference styles (including CMS overrides)
  useEffect(() => {
    const syncCatalog = (applyDefaults: boolean) => {
      const prods = getStoredProducts();
      const baseProds = prods && prods.length > 0 ? prods : PACKAGING_PRODUCTS;
      const cmsIndustry = resolveIndustryStyleItems(getCachedSiteCms()).map(toPackagingProduct);
      const merged = [...baseProds, ...cmsIndustry];
      setAllProducts(merged);
      const match = merged.find((p) => p.id === initialProductId);
      if (match) {
        setSelectedProduct(match);
        if (applyDefaults) {
          if (!(paramQty > 0)) setQuantity(match.moq || 250);
          if (!paramDims) setDimensions(match.dimensions?.standard || 'Standard Box Size');
        }
      }
    };

    syncCatalog(true);
    void fetchAndSyncSiteCms().then(() => syncCatalog(false));
    const onCmsEvent = () => syncCatalog(false);
    window.addEventListener(SITE_CMS_EVENT, onCmsEvent);
    window.addEventListener('storage', onCmsEvent);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, onCmsEvent);
      window.removeEventListener('storage', onCmsEvent);
    };
  }, [initialProductId, paramQty, paramDims]);

  // Step 1: Specs & Customization
  const [quantity, setQuantity] = useState<number>(
    paramQty > 0 ? paramQty : selectedProduct.moq || 250
  );
  const [dimensions, setDimensions] = useState(
    paramDims || selectedProduct.dimensions?.standard || 'Standard Box Size'
  );
  const [finish, setFinish] = useState<'kraft' | 'black' | 'white' | 'goldfoil'>(validInitialFinish);
  const [artworkFile, setArtworkFile] = useState<{ name: string; size: string; preview: string } | null>(null);

  // Step 2: Customer / Business Info
  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('Pakistan');

  // Order Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStepText, setProcessStepText] = useState('');
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [photoCopied, setPhotoCopied] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [showDielinePreview, setShowDielinePreview] = useState(false);
  const parsedOrderDims = useMemo(() => parseDimensionsToMm(dimensions), [dimensions]);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushFeedback, setPushFeedback] = useState<string | null>(null);
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);
  const cachedPngBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    setCanShareFiles(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
    );
    void getPushCapabilityStatus().then((st) => {
      setPushSupported(st.supported);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    cachedPngBlobRef.current = null;
    setPhotoCopied(false);
    preloadImageAsPngBlob(selectedProduct.image).then((blob) => {
      if (!cancelled && blob) {
        cachedPngBlobRef.current = blob;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedProduct.image]);

  // Switch product
  const handleProductChange = (prodId: string) => {
    const prod = allProducts.find(p => p.id === prodId) || combinedFallbackProducts.find(p => p.id === prodId);
    if (prod) {
      setSelectedProduct(prod);
      setQuantity(prod.moq || 500);
      setDimensions(prod.dimensions?.standard || 'Custom Standard Proof');
    }
  };

  // Handle Artwork Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setArtworkFile({
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          preview: event.target?.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const FINISH_LABELS: Record<'kraft' | 'black' | 'white' | 'goldfoil', string> = {
    kraft: 'Natural Kraft',
    black: 'Navy / Matte Black',
    white: 'Clean White Print',
    goldfoil: 'Luxury Gold Foil',
  };

  const buildOrderMessageText = (oid?: string) => {
    const boxPhotoUrl = buildBoxPreviewUrl(selectedProduct.id);
    return [
      `Assalam-o-Alaikum Executive Packs! New Packaging Order:`,
      oid ? `- Order ID: #${oid}` : null,
      `- Box: ${selectedProduct.name} (${selectedProduct.categoryLabel})`,
      `- Quantity: ${quantity.toLocaleString()} pcs`,
      `- Size: ${dimensions}`,
      `- Material & Finish: ${FINISH_LABELS[finish]}`,
      artworkFile ? `- Artwork Attached: ${artworkFile.name}` : `- Design: Need free preview on WhatsApp`,
      name.trim() ? `- Name: ${name.trim()}` : null,
      phone.trim() ? `- Phone: ${phone.trim()}` : null,
      company.trim() ? `- Shop / Brand: ${company.trim()}` : null,
      email.trim() ? `- Email: ${email.trim()}` : null,
      address.trim() ? `- Address: ${address.trim()}` : null,
      city.trim() ? `- City: ${city.trim()}` : null,
      postalCode.trim() ? `- Postal Code: ${postalCode.trim()}` : null,
      `- Box Photo: ${boxPhotoUrl}`,
      `Please confirm my order!`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const buildWhatsAppUrl = (oid?: string) =>
    `https://wa.me/923373714845?text=${encodeURIComponent(buildOrderMessageText(oid))}`;

  const copySelectedBoxPhoto = () => {
    void copyImageBlobToClipboard(cachedPngBlobRef.current, selectedProduct.image).then((ok) => {
      if (ok) setPhotoCopied(true);
    });
  };

  const handleQuickWhatsAppClick = () => {
    copySelectedBoxPhoto();
    triggerOrderWhatsAppMediaDispatch({
      productImage: selectedProduct.image,
      caption: buildOrderMessageText(orderId || undefined),
      artworkDataUrl: artworkFile?.preview,
    });
  };

  const handleSharePhotoAndOrder = () => {
    void shareBoxPhotoWithText({
      imageUrl: selectedProduct.image,
      title: `Executive Packs Order — ${selectedProduct.name}`,
      text: buildOrderMessageText(orderId || undefined),
    });
  };

  // Process Order Handler -> Immediately redirect to WhatsApp + log in Admin store
  const handleProcessOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Please enter your Name so we know who this order is for.');
      return;
    }
    if (!phone.trim() && (!email.trim() || !email.includes('@'))) {
      setErrorMessage('Please enter your Mobile / WhatsApp Number so our team can confirm your order.');
      return;
    }

    const generatedOrderId = `EP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderText = buildOrderMessageText(generatedOrderId);
    const directWaUrl = `https://wa.me/923373714845?text=${encodeURIComponent(orderText)}`;

    // Copy box photo to clipboard so user can Ctrl+V paste it straight into WhatsApp Web
    copySelectedBoxPhoto();

    // Send real box photo + caption automatically if Baileys Gateway is linked in /admin
    triggerOrderWhatsAppMediaDispatch({
      productImage: selectedProduct.image,
      caption: orderText,
      artworkDataUrl: artworkFile?.preview,
    });

    // Synchronously open WhatsApp right away inside user click event so popup blockers never block it
    if (typeof window !== 'undefined') {
      const popup = window.open(directWaUrl, '_blank', 'noopener,noreferrer');
      if (!popup) {
        window.location.href = directWaUrl;
      }
    }

    setIsProcessing(true);
    setProcessStepText('Sending order to WhatsApp...');

    // Save order into shared Admin Store
    if (typeof window !== 'undefined') {
      try {
        const storedOrders = localStorage.getItem('executive_b2b_orders_v1');
        const currentOrders = storedOrders ? JSON.parse(storedOrders) : [];
        const newOrderRecord = {
          id: generatedOrderId,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          company: company.trim() || `${name.trim()}`,
          contactName: name.trim(),
          email: email.trim() || 'Not provided (WhatsApp / Phone)',
          phone: phone.trim() || 'N/A',
          shippingAddress: address.trim() || 'Delivery details via WhatsApp',
          city: city.trim() || 'Lahore',
          country: country.trim() || 'Pakistan',
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          quantity: quantity,
          dimensions: dimensions,
          finish: finish,
          status: 'Pending CAD Proof',
          paymentStatus: 'Confirmed on WhatsApp',
          artworkName: artworkFile?.name || 'Will share logo on WhatsApp',
          notes: 'Placed via Direct WhatsApp Order form.',
        };
        localStorage.setItem('executive_b2b_orders_v1', JSON.stringify([newOrderRecord, ...currentOrders]));
      } catch (err) {
        console.error('Failed to sync order to admin store:', err);
      }
    }

    setTimeout(() => {
      setIsProcessing(false);
      setOrderId(generatedOrderId);
      setOrderComplete(true);
    }, 350);
  };

  const whatsappOrderUrl = buildWhatsAppUrl(orderId || undefined);

  return (
    <div className={`min-h-screen bg-[#F5F8FF] text-[#071330] pb-36 sm:pb-24 overflow-x-hidden selection:bg-sky-200 selection:text-[#00184F] ${orderComplete ? 'print:min-h-0 print:pb-0 print:bg-white' : ''}`}>
      
      {/* Top Checkout Header */}
      <header className={`sticky top-0 z-40 bg-[#F8FAFF]/95 backdrop-blur-xl border-b border-slate-200 ${orderComplete ? 'print:hidden' : ''}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <a 
              href="/" 
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#0039A2] transition p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg hover:bg-[#EEF4FF] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">Back</span>
            </a>
            <div className="h-4 w-px bg-slate-300 hidden sm:block"></div>
            <a href="/" className="hover:opacity-95 transition shrink-0">
              <BrandLogo variant="light" size="sm" badgeText="ORDER" />
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-600 whitespace-nowrap">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Direct Manufacturer Guarantee</span>
            </div>

            {/* Quick Top Proceed Button */}
            <button
              type="button"
              onClick={() => handleProcessOrder()}
              disabled={isProcessing}
              className="px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider transition shadow-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Order on WhatsApp</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className={`max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-12 ${orderComplete ? 'print:hidden' : ''}`}>
        
        {/* Title & Product Switcher Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4FF] text-[#0039A2] border border-[#99D6FF] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#0058D4]" />
              <span>Easy 2-Step Order &bull; Fast Dispatch</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#041238] tracking-tight leading-snug">
              Place Your Box Order in 1 Minute
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Pick quantity and size below, add your phone number &amp; address, and confirm — no complicated steps.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
            {/* Product Switcher Dropdown */}
            <div className="relative w-full md:w-auto">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Switch Product Line:
              </label>
              <div className="relative">
                <select
                  value={selectedProduct.id}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full md:w-auto max-w-full appearance-none bg-white border border-slate-300 rounded-xl px-4 py-2.5 pr-10 text-xs font-bold text-[#041238] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0058D4] cursor-pointer truncate"
                >
                  <optgroup label="Executive Packs Originals (Studio Branded)">
                    {allProducts.filter(p => !p.id.startsWith('ind-')).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.categoryLabel})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="23 Industry Packaging Styles (Made to Order)">
                    {allProducts.filter(p => p.id.startsWith('ind-')).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.categoryLabel})
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between animate-fade-in">
            <span>⚠️ {errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="text-rose-500 hover:text-rose-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Form Layout: 2 Columns */}
        <form onSubmit={(e) => handleProcessOrder(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLUMNS: Specs, Customization & Shipping Information */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* SECTION 1: Product Specs & Customization */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-sm">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                <span className="w-7 h-7 rounded-full bg-[#011C6B] text-[#3CD4FB] font-mono text-xs font-black flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#041238]">
                    Step 1: Quantity, Size &amp; Look
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedProduct.name} • {selectedProduct.categoryLabel}
                  </p>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-2.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    How Many Boxes Do You Need?
                  </label>
                  <span className="font-mono text-xs font-bold text-[#0039A2] bg-[#E6F4FF] px-2.5 py-1 rounded-full border border-[#99D6FF] whitespace-nowrap shrink-0">
                    MOQ: {selectedProduct.moq} pcs
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  {[
                    Math.min(selectedProduct.moq, 100),
                    selectedProduct.moq,
                    selectedProduct.moq * 2,
                    selectedProduct.moq * 4,
                  ].filter((v, i, arr) => arr.indexOf(v) === i).map((qtyVal) => (
                    <button
                      key={qtyVal}
                      type="button"
                      onClick={() => setQuantity(qtyVal)}
                      className={`p-3 rounded-xl border text-center transition ${
                        quantity === qtyVal
                          ? 'border-[#0039A2] bg-[#0039A2] text-white font-black shadow-sm'
                          : 'border-slate-200 bg-[#F5F8FF] hover:bg-[#E6F4FF] text-[#041238] font-bold'
                      }`}
                    >
                      <span className="block text-sm">{qtyVal.toLocaleString()}</span>
                      <span className="block text-[10px] opacity-75">boxes</span>
                    </button>
                  ))}
                </div>

                {/* Custom Quantity Input */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xs font-semibold text-slate-600">Or type exact count (min 25):</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={25}
                      step={25}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(25, Number(e.target.value)))}
                      className="w-28 sm:w-32 px-3 py-2 rounded-xl border border-slate-300 font-mono text-sm sm:text-xs font-bold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                    />
                    <span className="text-xs font-bold text-slate-500">boxes</span>
                  </div>
                </div>
              </div>

              {/* Custom Dimensions */}
              <div className="mb-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Box Size (Standard or Write Your Own):
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowDielinePreview((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                        showDielinePreview
                          ? 'bg-[#011C6B] text-white border-[#011C6B]'
                          : 'bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0058D4] border-[#BFDBFE]'
                      }`}
                    >
                      <Ruler className="w-3 h-3" />
                      <span>{showDielinePreview ? 'Hide CAD Drawing (mm)' : 'Live CAD Drawing (mm)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDimensions(selectedProduct.dimensions.standard)}
                      className="text-[11px] font-bold text-[#0058D4] hover:underline whitespace-nowrap shrink-0"
                    >
                      Use Recommended Size
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Ruler className="w-4 h-4 text-[#0058D4] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder="e.g. Standard size, or 8x6x4 inch, or For 1 lb cake"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-bold text-[#041238] focus:outline-none focus:ring-2 focus:ring-[#0058D4] bg-[#F5F8FF] focus:bg-white"
                    />
                  </div>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Not sure about exact dimensions? Write what goes inside or open <strong>Live CAD Drawing (mm)</strong> to see the exact blueprint &amp; scale.
                </span>

                {showDielinePreview && (
                  <div className="mt-4 rounded-2xl border border-[#BFDBFE] bg-[#F8FAFF] p-3 sm:p-4 animate-fade-in">
                    <DielineStudio
                      compact
                      initialCategory={mapCategoryToDielineId(selectedProduct.category, selectedProduct.id)}
                      initialL={parsedOrderDims?.l}
                      initialW={parsedOrderDims?.w}
                      initialH={parsedOrderDims?.h}
                      onApplyDimensions={(dimsStr) => {
                        setDimensions(dimsStr);
                        setShowDielinePreview(false);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Surface Finish Selector */}
              <div className="mb-6">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2.5">
                  Material &amp; Color Finish:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'kraft', name: 'Natural Kraft', extra: 'Eco Kraft Board' },
                    { id: 'black', name: 'Navy / Matte Black', extra: 'Smooth Dark Finish' },
                    { id: 'white', name: 'Clean White Print', extra: 'Crisp White Card' },
                    { id: 'goldfoil', name: 'Luxury Gold Foil', extra: 'Metallic Foil Accent' },
                  ].map((fin) => (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => setFinish(fin.id as any)}
                      className={`p-3 rounded-xl border text-left transition whitespace-nowrap ${
                        finish === fin.id
                          ? 'border-[#0058D4] bg-[#E6F4FF] shadow-sm'
                          : 'border-slate-200 bg-[#F5F8FF] hover:bg-[#EEF4FF]'
                      }`}
                    >
                      <span className="block text-[11px] sm:text-xs font-bold text-[#041238] truncate">{fin.name}</span>
                      <span className="block text-[10px] text-slate-500 mt-0.5 truncate">{fin.extra}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload Artwork / Logo */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Upload Logo / Design (Optional):
                  </label>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 whitespace-nowrap shrink-0">
                    Optional &bull; Free Design Help
                  </span>
                </div>
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center hover:border-[#0058D4] transition bg-[#F5F8FF]">
                  {artworkFile ? (
                    <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-200">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={artworkFile.preview} alt="Artwork" className="w-10 h-10 object-cover rounded-lg border border-slate-200" />
                        <div className="text-left">
                          <span className="text-xs font-bold text-[#041238] block truncate max-w-xs">{artworkFile.name}</span>
                          <span className="text-[10px] text-slate-500">{artworkFile.size} • Attached</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArtworkFile(null)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block py-3">
                      <Upload className="w-6 h-6 text-[#0058D4] mx-auto mb-1.5" />
                      <span className="text-xs font-bold text-[#0039A2] hover:underline block">
                        Click to attach a logo or photo (optional)
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Don&apos;t have a design file ready? No problem &mdash; skip this step and our designer will prepare a free preview for you on WhatsApp!
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf,.ai,.svg"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

            </div>

            {/* SECTION 2: Shipping & Business Details */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-sm">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                <span className="w-7 h-7 rounded-full bg-[#011C6B] text-[#3CD4FB] font-mono text-xs font-black flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#041238]">
                    Step 2: Your Name, Phone &amp; Delivery Address
                  </h3>
                  <p className="text-xs text-slate-500">
                    Just enter your name &amp; mobile number &mdash; email is optional!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Your Full Name *:</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aasim Ameer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Mobile / WhatsApp Number *:</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0337 3714845"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Shop / Brand Name (Optional):</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Lahore Bakehouse"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Email Address (Optional):</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-600 block mb-1">Delivery Address (Shop / Home / Office):</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, Market, Plaza, or Office address"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">City:</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lahore, Karachi, Islamabad"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Postal / Zip Code (Optional):</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
                  />
                </div>
              </div>

              {/* Direct Form Proceed Action Button */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Free design preview shared before printing starts</span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleQuickWhatsAppClick}
                    className="w-full sm:w-auto px-5 py-3.5 rounded-xl sm:rounded-full bg-[#EEF4FF] hover:bg-[#DCEBFF] text-[#011C6B] border border-[#99D6FF] font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Quick Chat on WhatsApp</span>
                  </a>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl sm:rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap shrink-0"
                  >
                    {isProcessing ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
                        <span>Opening WhatsApp...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Place Order on WhatsApp</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* RIGHT 5 COLUMNS: Sticky Order Summary & Action Button */}
          <div className="lg:col-span-5 sticky top-24 space-y-6">
            
            {/* Summary Box */}
            <div className="bg-gradient-to-b from-[#0039A2] via-[#011C6B] to-[#000A45] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl border border-[#1E3A8A]/70">
              <h3 className="text-base font-extrabold uppercase tracking-wider text-[#3CD4FB] mb-4 pb-3 border-b border-white/15 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-[10px] font-mono text-emerald-300 font-bold">DIRECT WHATSAPP</span>
              </h3>

              {/* Product Mini Preview */}
              <div className="pb-5 border-b border-white/15 space-y-3">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#000A45] shrink-0 border border-[#1E3A8A]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                      {selectedProduct.name}
                    </h4>
                    <span className="text-[11px] text-slate-300 block mt-0.5">
                      {quantity.toLocaleString()} units • {selectedProduct.categoryLabel}
                    </span>
                    <span className="text-[10px] text-[#3CD4FB] font-semibold block mt-0.5">
                      Finish: {FINISH_LABELS[finish]}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#000A45]/75 border border-[#1E3A8A]/80 text-[11px]">
                  <span className="text-sky-200 font-medium">
                    {photoCopied ? '✓ Pic copied (Ctrl+V in WhatsApp)' : 'Box pic auto-copies for WhatsApp'}
                  </span>
                  <button
                    type="button"
                    onClick={copySelectedBoxPhoto}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#3CD4FB] font-bold transition whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3 h-3 shrink-0" />
                    <span>{photoCopied ? 'Copied' : 'Copy Pic'}</span>
                  </button>
                </div>
              </div>

              {/* Specs Breakdown */}
              <div className="py-4 space-y-2.5 text-xs border-b border-white/15 font-medium">
                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Quantity</span>
                  <span className="font-mono text-white font-bold">{quantity.toLocaleString()} pcs</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Dimensions</span>
                  <span className="font-mono text-white font-bold text-right truncate max-w-[190px]">{dimensions}</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Material &amp; Finish</span>
                  <span className="text-white font-bold text-right">{FINISH_LABELS[finish]}</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Digital CAD Dieline Proof</span>
                  <span className="text-[#3CD4FB] font-bold">FREE Included</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Design Preview Help</span>
                  <span className="text-emerald-400 font-bold">Shared on WhatsApp</span>
                </div>

                <div className="flex justify-between text-slate-200 gap-2">
                  <span>Production Lead Time</span>
                  <span className="font-semibold text-white">{selectedProduct.leadTime}</span>
                </div>
              </div>

              {/* Order Destination Banner */}
              <div className="pt-4 pb-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-200 uppercase">Order Dispatch:</span>
                  <span className="font-mono text-sm sm:text-base font-black text-emerald-300">
                    Direct Factory WhatsApp
                  </span>
                </div>
                <span className="text-[11px] text-slate-300 block mt-1">
                  Submit your details and we will instantly confirm your order &amp; free design preview on WhatsApp.
                </span>
              </div>

              {/* Process Order CTA Buttons */}
              <div className="space-y-2.5">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 sm:py-4 rounded-xl sm:rounded-full bg-[#25D366] hover:bg-[#20b858] disabled:bg-slate-700 text-white font-black text-xs sm:text-sm uppercase tracking-wider transition shadow-lg shadow-emerald-950/30 flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
                >
                  {isProcessing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
                      <span>{processStepText}</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Place Order &amp; Open WhatsApp</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  )}
                </button>

                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleQuickWhatsAppClick}
                  className="w-full py-3 rounded-xl sm:rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/20 transition whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#3CD4FB] shrink-0" />
                  <span>Open WhatsApp Chat Directly</span>
                </a>
              </div>

              <div className="mt-4 text-center">
                <span className="text-[11px] text-slate-300 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3CD4FB]" />
                  <span>100% Quality Match Guarantee & Fast Dispatch</span>
                </span>
              </div>
            </div>

            {/* Trust Certifications Card */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#041238]">
                <CheckCircle2 className="w-4 h-4 text-[#0058D4] shrink-0" />
                <span>Pre-Production Proof Guarantee</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Before physical production starts, our engineers share a 1:1 CAD dieline proof on WhatsApp for your final approval.
              </p>
            </div>

          </div>

        </form>

      </main>

      {/* SUCCESS MODAL & WHATSAPP HANDOFF RECEIPT */}
      {orderComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000A45]/80 backdrop-blur-md animate-fade-in print:static print:inset-auto print:bg-white print:p-0 print:block">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 text-center print:shadow-none print:border-slate-300 print:mx-auto print:max-w-none print:rounded-xl">
            
            {/* Success Badge */}
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <span className="text-xs font-mono font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 whitespace-nowrap">
              Sent to Factory WhatsApp
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#041238] tracking-tight mt-3">
              Order #{orderId} Ready on WhatsApp!
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Thank you, <strong className="text-[#041238]">{name}</strong>. Your box order &amp; photo link have been prepared for WhatsApp. {photoCopied ? 'Box photo is copied to your clipboard — press Ctrl+V in WhatsApp Web to paste the picture!' : 'Click Copy Box Photo or Share Photo below to attach the box image.'}
            </p>

            {/* Receipt Summary Card */}
            <div className="my-5 p-4 sm:p-5 rounded-2xl bg-[#F5F8FF] border border-slate-200 text-left text-xs space-y-2.5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    {photoCopied ? '✓ Box Pic Copied (Ctrl+V in WhatsApp)' : 'Selected Box Preview'}
                  </span>
                  <span className="font-bold text-[#041238] block truncate">{selectedProduct.name}</span>
                  <span className="text-[11px] text-slate-500">{selectedProduct.categoryLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={copySelectedBoxPhoto}
                  className="px-3 py-1.5 rounded-lg bg-[#E6F4FF] hover:bg-[#D2EAFF] text-[#0039A2] font-bold text-[11px] inline-flex items-center gap-1 transition whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3 h-3 shrink-0" />
                  <span>{photoCopied ? 'Copied!' : 'Copy Pic'}</span>
                </button>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Quantity:</span>
                <span className="font-mono font-bold text-[#041238]">{quantity.toLocaleString()} pcs</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Dimensions:</span>
                <span className="font-mono font-bold text-[#041238] text-right">{dimensions}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Material &amp; Finish:</span>
                <span className="font-bold text-[#041238]">{FINISH_LABELS[finish]}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Order Method:</span>
                <span className="font-mono font-bold text-emerald-700">
                  Direct WhatsApp Factory Desk
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                <span>Estimated Factory Dispatch:</span>
                <span className="font-semibold text-emerald-700">5-7 Business Days</span>
              </div>
            </div>

            {/* Action Buttons (Hidden in Print / PDF) */}
            <div className="flex flex-wrap gap-2.5 justify-center print:hidden">
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleQuickWhatsAppClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20b858] text-white text-xs font-extrabold transition shadow-md whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Open WhatsApp Order</span>
              </a>

              {canShareFiles && (
                <button
                  type="button"
                  onClick={handleSharePhotoAndOrder}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0039A2] hover:bg-[#0058D4] text-white text-xs font-bold transition shadow-md whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Send Photo + Text</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-slate-300 text-[#041238] text-xs font-bold hover:bg-[#EEF4FF] transition shadow-sm whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Print Order Slip</span>
              </button>

              {pushSupported && !pushFeedback && (
                <button
                  type="button"
                  disabled={isSubscribingPush}
                  onClick={async () => {
                    setIsSubscribingPush(true);
                    const res = await subscribeToOrderUpdates();
                    setPushFeedback(res.message);
                    setIsSubscribingPush(false);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#99D6FF] bg-[#EEF4FF] hover:bg-[#DCEBFF] text-[#0039A2] text-xs font-bold transition shadow-sm whitespace-nowrap shrink-0"
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>{isSubscribingPush ? 'Checking...' : 'Order Status Alerts'}</span>
                </button>
              )}

              <a
                href="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold transition shadow-md whitespace-nowrap shrink-0"
              >
                <span>Back to Home</span>
              </a>
            </div>

            {pushFeedback && (
              <p className="mt-3 text-[11px] font-medium text-[#0039A2] bg-[#EEF4FF] border border-[#99D6FF] rounded-xl px-3 py-2 print:hidden">
                {pushFeedback}
              </p>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#0039A2] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-[#0039A2]">Loading Order Processing Engine...</p>
        </div>
      </div>
    }>
      <OrderContent />
    </Suspense>
  );
}
