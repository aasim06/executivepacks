'use client';

import React from 'react';
import { X, Check, ShieldCheck, Ruler, Clock, PackageCheck, ArrowRight, MessageCircle } from 'lucide-react';
import { PackagingProduct } from '@/data/categories';
import {
  preloadImageAsPngBlob,
  copyImageBlobToClipboard,
  triggerOrderWhatsAppMediaDispatch,
  buildBoxPreviewUrl,
} from '@/lib/whatsappMediaHelper';

interface ModalProps {
  product: PackagingProduct | null;
  onClose: () => void;
}

export default function CategoryModal({ product, onClose }: ModalProps) {
  const [selectedImage, setSelectedImage] = React.useState<string>(product?.image || '');
  const [photoCopied, setPhotoCopied] = React.useState(false);
  const cachedPngBlobRef = React.useRef<Blob | null>(null);

  React.useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setPhotoCopied(false);
    }
  }, [product]);

  React.useEffect(() => {
    const imgToCache = selectedImage || product?.image;
    if (!imgToCache) return;
    let cancelled = false;
    cachedPngBlobRef.current = null;
    preloadImageAsPngBlob(imgToCache).then((blob) => {
      if (!cancelled && blob) {
        cachedPngBlobRef.current = blob;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedImage, product?.image]);

  if (!product) return null;

  const activeImage = selectedImage || product.image;
  const modalWaCaption = [
    `Assalam-o-Alaikum Executive Packs! I want to order:`,
    `- Box: ${product.name} (${product.categoryLabel})`,
    `- MOQ: ${product.moq} pcs`,
    `- Size: ${product.dimensions?.standard || 'Custom'}`,
    `- Box Photo: ${buildBoxPreviewUrl(product.id)}`,
    `Please connect with me on WhatsApp!`,
  ].join('\n');

  const handleDirectWhatsAppClick = () => {
    copyImageBlobToClipboard(cachedPngBlobRef.current, activeImage).then((ok) => {
      if (ok) setPhotoCopied(true);
    });
    triggerOrderWhatsAppMediaDispatch({
      productImage: activeImage,
      caption: modalWaCaption,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#000A45]/75 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full sm:max-w-2xl max-h-[88vh] sm:max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* iOS Drag Handle Bar on Mobile */}
        <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-3 sm:hidden"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 sm:top-5 right-4 sm:right-5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 hover:bg-[#EEF4FF] text-slate-600 hover:text-[#0039A2] flex items-center justify-center transition"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header */}
        <div className="mb-4 sm:mb-6 pr-8">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-[#0039A2] uppercase tracking-wider bg-[#E6F4FF] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border border-[#BAE6FD]">
              {product.categoryLabel || 'Custom Packaging'}
            </span>
            <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border ${product.badgeColor || 'bg-[#E6F4FF] text-[#0039A2] border-[#99D6FF]'}`}>
              {product.badge || 'Factory Direct'}
            </span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#041238] tracking-tight leading-snug">
            {product.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">{product.tagline || product.description}</p>
        </div>

        {/* Image Preview & Key Specs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div className="flex flex-col gap-2">
            <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={selectedImage || product.image} 
                alt={product.name} 
                onError={(e) => { (e.target as HTMLImageElement).src = '/products/ep/hanger-1.jpg'; }}
                className="w-full h-full object-cover object-center transition-all duration-200" 
                decoding="async"
                loading="eager"
              />
            </div>

            {/* Thumbnail switcher if hoverImage exists */}
            {product.hoverImage && product.hoverImage !== product.image && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedImage(product.image)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                    selectedImage === product.image
                      ? 'border-[#0058D4] bg-[#E6F4FF] text-[#0039A2] shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Front View
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImage(product.hoverImage!)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                    selectedImage === product.hoverImage
                      ? 'border-[#0058D4] bg-[#E6F4FF] text-[#0039A2] shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Inside / Open View
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div className="p-4 rounded-xl bg-[#F5F8FF] border border-slate-200/80">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Box Size (Standard or Custom)</span>
              <div className="flex items-center gap-2 font-mono font-bold text-[#041238] text-sm">
                <Ruler className="w-4 h-4 text-[#0058D4]" />
                <span>{product.dimensions?.standard || 'Made to Your Custom Size'}</span>
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold block mt-1">✓ We can make any custom size you need</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F5F8FF] border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Minimum Order</span>
                <span className="text-base font-extrabold text-[#041238]">From {product.moq} pcs</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F8FF] border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Ready &amp; Dispatched</span>
                <span className="text-base font-extrabold text-[#041238] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#0058D4]" /> {product.leadTime || '5-7 Business Days'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#EBF5FF] border border-[#99D6FF]">
              <span className="text-[11px] font-bold text-[#0039A2] block mb-0.5">Free Design Check Included</span>
              <p className="text-[11px] text-[#011C6B]">Before printing starts, we share a clean layout preview for your approval.</p>
            </div>
          </div>
        </div>

        {/* Clickable Quick-Order Quantity Selectors (Zero Fixed Prices — Direct to WhatsApp Order) */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Click Any Batch Quantity to Place Order
            </h4>
            <span className="text-[10px] font-semibold text-emerald-700">Direct WhatsApp Confirmation</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(product.pricingTiers && product.pricingTiers.length > 0 
              ? product.pricingTiers 
              : [
                  { qty: '250 pcs' },
                  { qty: '500 pcs' },
                  { qty: '1000 pcs' },
                  { qty: '2500 pcs' },
                ]
            ).map((tier, idx) => {
              const numericQty = parseInt(tier.qty.replace(/[^0-9]/g, ''), 10) || product.moq;
              return (
                <a
                  key={idx}
                  href={`/order?productId=${product.id}&qty=${numericQty}`}
                  className="p-3 rounded-xl bg-[#F5F8FF] border border-slate-200 text-center hover:border-[#0058D4] hover:bg-[#E6F4FF] transition group block"
                >
                  <span className="text-sm font-extrabold text-[#041238] group-hover:text-[#0039A2] block">{tier.qty}</span>
                  <span className="text-[10px] font-semibold text-slate-500 block mt-0.5">Custom Printed</span>
                  <span className="text-[10px] font-bold text-[#0058D4] block mt-1 opacity-80 group-hover:opacity-100 transition whitespace-nowrap">
                    Select &amp; Order &rarr;
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Materials & Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Materials & Board Grade</h4>
            <ul className="space-y-1.5">
              {(product.materials && product.materials.length > 0 
                ? product.materials 
                : ['350 GSM SBS Virgin Paperboard', 'Recyclable Kraft Fluting']
              ).map((mat, i) => (
                <li key={i} className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{mat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Key Engineering Features</h4>
            <ul className="space-y-1.5">
              {(product.features && product.features.length > 0
                ? product.features
                : ['Custom Die-Cut Structural Dieline', 'CMYK Offset + Metallic Foil Finish']
              ).map((feat, i) => (
                <li key={i} className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <PackageCheck className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">
              {photoCopied ? 'Box pic copied — press Ctrl+V in WhatsApp!' : 'Free Sample Box with Bulk Orders'}
            </span>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button 
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl sm:rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition whitespace-nowrap"
            >
              Close
            </button>
            <a
              href={`https://wa.me/923373714845?text=${encodeURIComponent(modalWaCaption)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDirectWhatsAppClick}
              className="w-full sm:w-auto py-3 px-5 rounded-xl sm:rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Direct WhatsApp</span>
            </a>
            <a
              href={`/order?productId=${product.id}`}
              className="w-full sm:w-auto py-3 px-6 rounded-xl sm:rounded-full bg-[#0039A2] hover:bg-[#0058D4] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-[#0039A2]/25 transition active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>Order This Box Now</span>
              <ArrowRight className="w-4 h-4 text-[#3CD4FB] shrink-0" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
