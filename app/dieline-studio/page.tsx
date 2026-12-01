'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DielineStudio from '@/components/DielineStudio';
import { DielineCategoryId, mapCategoryToDielineId } from '@/lib/dielineEngine';
import {
  ChevronRight,
  Ruler,
  Sparkles,
  CheckCircle2,
  Layers,
  Download,
  Box,
} from 'lucide-react';

function DielineStudioPageContent() {
  const searchParams = useSearchParams();
  const paramCat = searchParams.get('category') || undefined;
  const paramL = Number(searchParams.get('l')) || undefined;
  const paramW = Number(searchParams.get('w')) || undefined;
  const paramH = Number(searchParams.get('h')) || undefined;

  const initialCat: DielineCategoryId = paramCat
    ? mapCategoryToDielineId(paramCat)
    : 'bakery-boxes';

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#071330] flex flex-col selection:bg-sky-200 selection:text-[#00184F]">
      <Navbar />

      {toastMsg && (
        <div className="fixed bottom-24 right-5 z-50 bg-white border border-slate-200 shadow-xl rounded-xl px-4 py-2.5 text-xs font-bold text-[#041238] flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-5 font-medium">
          <Link href="/" className="hover:text-[#0039A2] transition whitespace-nowrap">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#041238] font-bold">Live CAD DieLine Studio (mm)</span>
        </nav>

        {/* Clean White Engineering Header Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xs mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#0058D4]" />
                <span>Interactive Packaging CAD &amp; Millimeter Size Visualizer</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-[#041238] tracking-tight leading-tight">
                Live Parametric CAD <span className="text-[#0058D4]">DieLine &amp; Box Size Studio</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Apni box category chunein, exact <strong>mm / cm / inches</strong> mein Length × Width × Height daalein, aur turant fold lines, cut lines, flat sheet size aur 3D real-world size comparison dekhein.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 shrink-0 text-[11px] font-bold text-[#041238]">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                <Ruler className="w-4 h-4 text-[#0058D4] shrink-0" />
                <span>6 CAD Box Styles</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Cut &amp; Crease Marks</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                <Box className="w-4 h-4 text-[#0058D4] shrink-0" />
                <span>3D &amp; Phone Scale</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                <Download className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>PNG &amp; SVG Export</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Interactive Parametric CAD Studio */}
        <DielineStudio
          initialCategory={initialCat}
          initialL={paramL}
          initialW={paramW}
          initialH={paramH}
          mode="public"
          onToast={handleToast}
        />
      </main>

      <Footer />
    </div>
  );
}

export default function DielineStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center text-sm font-bold text-[#011C6B]">
          Loading CAD DieLine Studio...
        </div>
      }
    >
      <DielineStudioPageContent />
    </Suspense>
  );
}
