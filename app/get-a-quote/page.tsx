import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CustomQuoteStudio from '@/components/CustomQuoteStudio';
import { buildPageMetadata } from '@/lib/seo';
import { 
  ChevronRight, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Truck
} from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Custom Packaging Quote & Direct WhatsApp Order | Executive Packs',
  description:
    'Configure and submit your custom packaging specifications directly on WhatsApp. Choose custom dieline dimensions, FSC board grades, luxury embellishments, and quantity with free CAD proofing.',
  path: '/get-a-quote',
  keywords: [
    'custom packaging order',
    'custom boxes configurator',
    'dieline CAD proof',
    'rigid luxury packaging order',
    'corrugated mailer custom boxes',
  ],
});

export default function GetAQuotePage() {
  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#071330] flex flex-col selection:bg-sky-200 selection:text-[#00184F]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 sm:pb-24">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 font-medium">
          <Link href="/" className="hover:text-[#0039A2] transition whitespace-nowrap">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#041238] font-bold">Custom Packaging Order Studio</span>
        </nav>

        {/* Studio Hero Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm mb-10 sm:mb-12">
          <div className="max-w-4xl space-y-4">
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E6F4FF] text-[#0039A2] text-xs font-bold border border-[#99D6FF]">
              <Sparkles className="w-3.5 h-3.5 text-[#0058D4]" />
              <span>Direct Factory Manufacturing • Instant WhatsApp Dispatch</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#041238] tracking-tight leading-tight">
              Bespoke Industrial Packaging <br className="hidden sm:inline" />
              <span className="text-[#0058D4]">Order &amp; Spec Studio</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
              Configure your box architecture, exact millimeter or inch dieline measurements, FSC-certified board calipers, and luxury surface embellishments. Submit your order directly to our factory WhatsApp desk for rapid engineering approval.
            </p>

            {/* Quality assurance bar */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-[#F5F8FF] p-2.5 rounded-xl border border-slate-200/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Free 1:1 CAD Dieline Proof</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-[#F5F8FF] p-2.5 rounded-xl border border-slate-200/80">
                <Clock className="w-4 h-4 text-[#0058D4] shrink-0" />
                <span>2-Hour Engineering Review</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-[#F5F8FF] p-2.5 rounded-xl border border-slate-200/80">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ISO 9001:2015 Certified</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-[#F5F8FF] p-2.5 rounded-xl border border-slate-200/80">
                <Truck className="w-4 h-4 text-[#0058D4] shrink-0" />
                <span>Free Doorstep Delivery</span>
              </div>
            </div>

          </div>
        </div>

        {/* Full-width High-End Quote Studio Component */}
        <CustomQuoteStudio 
          initialProduct="Custom Manufactured Packaging Box" 
          initialCategory="Industrial B2B Packaging"
          className="mb-16 sm:mb-20"
        />

        {/* Assurance & Help Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-[#011C6B] to-[#000A45] text-white p-6 sm:p-10 border border-[#1E3A8A]/70 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-mono font-bold text-[#3CD4FB] uppercase tracking-widest bg-[#000A45]/70 px-3 py-1 rounded-full border border-[#3CD4FB]/35 inline-block">
              HUMAN PACKAGING ENGINEERS ON STANDBY
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Have complex dielines or custom structural inserts?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Our packaging engineers in Kasur Road, Lahore can review your CAD files directly, calculate tensile load tolerances, and provide tailored physical press proofs.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 w-full md:w-auto shrink-0">
            <a
              href="https://wa.me/923373714845?text=Hi%20Executive%20Packs,%20I%20need%20custom%20engineering%20consultation%20for%20my%20packaging%20dielines."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto py-3 px-6 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider transition text-center shadow-md flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>WhatsApp Engineer</span>
            </a>
            <Link
              href="/order"
              className="w-full sm:w-auto py-3 px-6 rounded-full bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs uppercase tracking-wider transition text-center border border-white/20 inline-flex items-center justify-center whitespace-nowrap shrink-0"
            >
              Order Sample Kit
            </Link>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
