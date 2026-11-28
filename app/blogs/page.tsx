'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  BookOpen, 
  ArrowRight, 
  Clock, 
  CheckCircle2
} from 'lucide-react';

const BLOG_ARTICLES = [
  {
    id: 'ultimate-guide-custom-food-packaging',
    title: 'The Ultimate Guide to Custom Food Packaging: Safety, Materials & Branding',
    category: 'Food & Beverage',
    readTime: '6 min read',
    date: 'November 2026',
    image: '/products/ep/bakery-1.jpg',
    excerpt: 'Discover why food-grade barrier coatings, non-toxic soy inks, and FSC-certified virgin kraft are critical for takeout, bakery, and frozen food brands.',
    highlights: ['Food-Grade Virgin Kraft vs Recycled', 'Grease & Moisture Barrier Liners', 'FDA & Halal Food Packaging Compliance'],
  },
  {
    id: 'kraft-vs-sbs-paperboard',
    title: 'Kraft vs Bleached SBS Paperboard: Which Material Suits Your Custom Box?',
    category: 'Materials & Engineering',
    readTime: '5 min read',
    date: 'October 2026',
    image: '/products/ep/hanger-5.jpg',
    excerpt: 'A comprehensive technical comparison between raw eco brown kraft and ultra-white SBS virgin paperboard for cosmetic, retail, and luxury packaging.',
    highlights: ['Burst Strength & GSM Comparison', 'Offset Color Fidelity & Foil Hot Stamping', 'Eco Sustainability & Recyclability'],
  },
  {
    id: 'offset-vs-digital-printing-guide',
    title: 'Offset vs Digital Printing for Packaging: Cost, Quality & Minimums',
    category: 'Printing Technology',
    readTime: '7 min read',
    date: 'October 2026',
    image: '/products/ep/electric-1.jpg',
    excerpt: 'When to choose HP Indigo Digital printing for short runs versus Heidelberg CMYK Offset printing for high-volume wholesale packaging runs.',
    highlights: ['Per-Unit Cost Curves at 250 vs 10,000 units', 'Metallic Foil & Spot UV Lamination', 'Color Matching & Pantones'],
  },
  {
    id: 'luxury-rigid-setup-boxes-dieline',
    title: 'Anatomy of a Luxury Rigid Setup Box: Greyboard, Inserts & Finishes',
    category: 'Luxury Packaging',
    readTime: '8 min read',
    date: 'September 2026',
    image: '/products/ep/rigid-1.jpg',
    excerpt: 'How leading perfumes, watches, and jewelry brands engineer magnetic closure rigid setup boxes with custom high-density EVA foam inserts.',
    highlights: ['1.5mm - 3.0mm Chipboard Structure', 'Magnetic Flap Closures & Velvet Inlays', 'Embossing, Debossing & Soft-Touch Matte'],
  },
  {
    id: 'ecommerce-subscription-mailers',
    title: 'Designing E-Commerce Subscription Mailers That Survive Transit',
    category: 'E-Commerce Logistics',
    readTime: '5 min read',
    date: 'August 2026',
    image: '/products/ep/electric-2.jpg',
    excerpt: 'Roll-end tuck-front (RETF) corrugated mailer boxes provide optimal unboxing excitement while eliminating courier damage during parcel transit.',
    highlights: ['E-Flute vs B-Flute Structural Rigidity', 'Inside-Out Dual-Sided Printing', 'Self-Locking Dust Flaps & Peel-and-Seal'],
  },
  {
    id: 'optimizing-packaging-production-efficiency',
    title: '5 Proven Ways to Streamline B2B Packaging Production & Turnaround',
    category: 'Factory Guide',
    readTime: '6 min read',
    date: 'July 2026',
    image: '/products/ep/bakery-4.jpg',
    excerpt: 'Smart dieline nesting, standard board sheet optimization, and seasonal batch planning tips direct from our manufacturing production floor.',
    highlights: ['Dieline Nesting on Sheet Layouts', 'Standard vs Custom Tooling Dies', 'Batch Production Scheduling'],
  },
];

export default function BlogsPage() {
  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#071330] flex flex-col justify-between selection:bg-sky-200 selection:text-[#00184F]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-16 sm:pb-24">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E6F4FF] text-[#0039A2] text-xs font-bold mb-3 border border-[#99D6FF]">
            <BookOpen className="w-3.5 h-3.5 text-[#0058D4]" />
            <span>Executive Packs Packaging Knowledge Hub</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#041238] tracking-tight leading-tight">
            Packaging Engineering, Materials & Printing Insights
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
            Expert guides, material comparisons, dieline structural analysis, and factory printing specifications from our 42+ years of manufacturing experience.
          </p>
        </div>

        {/* Featured Article Card */}
        <div className="mb-12 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 relative aspect-16/10 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={BLOG_ARTICLES[0].image} 
                alt={BLOG_ARTICLES[0].title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#011C6B] text-white text-[11px] font-bold shadow-md border border-[#3CD4FB]/40">
                Featured Guide
              </span>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span className="text-[#0058D4] font-bold uppercase tracking-wider">{BLOG_ARTICLES[0].category}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {BLOG_ARTICLES[0].readTime}</span>
                <span>•</span>
                <span>{BLOG_ARTICLES[0].date}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#041238] leading-snug">
                {BLOG_ARTICLES[0].title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {BLOG_ARTICLES[0].excerpt}
              </p>
              <div className="space-y-2 pt-2">
                {BLOG_ARTICLES[0].highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  href="/order"
                  className="px-6 py-3 rounded-full bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-xs uppercase tracking-wider transition inline-flex items-center justify-center gap-2 shadow-sm whitespace-nowrap shrink-0"
                >
                  <span>Request Custom Dieline Proof</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {BLOG_ARTICLES.slice(1).map((article) => (
            <div 
              key={article.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 hover:border-[#93C5FD] shadow-xs hover:shadow-md transition flex flex-col"
            >
              <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#0039A2] text-[10px] font-bold border border-[#BAE6FD] shadow-xs">
                  {article.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium mb-2">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{article.readTime}</span>
                    <span>•</span>
                    <span>{article.date}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#041238] leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/order`}
                    className="text-xs font-bold text-[#0058D4] hover:text-[#0039A2] inline-flex items-center gap-1 group whitespace-nowrap shrink-0"
                  >
                    <span>Get Wholesale Quote</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition shrink-0" />
                  </Link>
                  <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">EXECUTIVE B2B</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </main>

      <Footer />
    </div>
  );
}
