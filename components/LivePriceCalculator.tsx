'use client';

import React, { useState } from 'react';
import { PackageCheck, CheckCircle2 } from 'lucide-react';
import DielineStudio from '@/components/DielineStudio';

export default function LivePriceCalculator() {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <section
      id="quote-section"
      className="py-10 sm:py-20 bg-[#EEF4FF] border-t border-slate-200/80 relative overflow-hidden"
    >
      {/* Decorative Royal-Cyan Glow */}
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-[#3CD4FB]/20 rounded-full blur-3xl pointer-events-none"></div>

      {toastMsg && (
        <div className="fixed bottom-24 right-5 z-50 bg-white border border-slate-200 shadow-xl rounded-xl px-4 py-2.5 text-xs font-bold text-[#041238] flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#BAE6FD] text-[#0039A2] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2.5 shadow-xs whitespace-nowrap">
            <PackageCheck className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
            <span>Live Box Size &amp; CAD Studio</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#041238] tracking-tight">
            Set Exact Size (mm), View Live Drawing &amp; Order
          </h2>
          <p className="text-xs sm:text-base text-slate-600 mt-2 sm:mt-3 font-medium px-2">
            Apni category chunein, Length × Width × Height (mm / inches) adjust karein, aur turant 2D CAD dieline &amp; 3D scale guide dekh kar WhatsApp par order karein.
          </p>
        </div>

        {/* Unified 6-Category Interactive CAD + Batch Builder */}
        <DielineStudio
          mode="public"
          enableBatchOrderBar
          onToast={handleToast}
        />
      </div>
    </section>
  );
}
