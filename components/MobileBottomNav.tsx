'use client';

import React, { useState, useEffect } from 'react';
import { Home, Package, Calculator, Palette, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState('home');

  // Track active section when scrolling with rAF throttling
  useEffect(() => {
    if (pathname !== '/') return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPos = window.scrollY + 200;
          const categoriesEl = document.getElementById('categories-section');
          const quoteEl = document.getElementById('quote-section');
          const customizerEl = document.getElementById('customizer-section');

          if (customizerEl && scrollPos >= customizerEl.offsetTop) {
            setActiveTab('studio');
          } else if (quoteEl && scrollPos >= quoteEl.offsetTop) {
            setActiveTab('calc');
          } else if (categoriesEl && scrollPos >= categoriesEl.offsetTop) {
            setActiveTab('boxes');
          } else {
            setActiveTab('home');
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  if (pathname?.startsWith('/admin') || pathname === '/offline') {
    return null;
  }

  const isOrder = pathname === '/order';

  const triggerHapticTap = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(6);
    }
  };

  return (
    <nav 
      aria-label="Mobile Bottom Navigation"
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,28,107,0.08)] pb-[max(env(safe-area-inset-bottom),8px)] pt-1.5 px-2 select-none"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        
        {/* 1. Home */}
        <Link
          href="/"
          onClick={() => {
            triggerHapticTap();
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] gap-0.5 py-1 px-2 rounded-2xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 ${
            activeTab === 'home' && !isOrder && pathname === '/'
              ? 'text-[#0039A2] font-bold'
              : 'text-slate-500 hover:text-[#041238] font-medium'
          }`}
        >
          <div className={`p-1 rounded-xl transition ${activeTab === 'home' && !isOrder && pathname === '/' ? 'bg-[#E6F4FF] text-[#0058D4]' : ''}`}>
            <Home className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight">Home</span>
        </Link>

        {/* 2. Boxes Catalog */}
        <a
          href="/#categories-section"
          onClick={() => {
            triggerHapticTap();
            setActiveTab('boxes');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] gap-0.5 py-1 px-2 rounded-2xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 ${
            activeTab === 'boxes' && !isOrder
              ? 'text-[#0039A2] font-bold'
              : 'text-slate-500 hover:text-[#041238] font-medium'
          }`}
        >
          <div className={`p-1 rounded-xl transition ${activeTab === 'boxes' && !isOrder ? 'bg-[#E6F4FF] text-[#0058D4]' : ''}`}>
            <Package className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight">Boxes</span>
        </a>

        {/* 3. Calculator */}
        <a
          href="/#quote-section"
          onClick={() => {
            triggerHapticTap();
            setActiveTab('calc');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] gap-0.5 py-1 px-2 rounded-2xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 ${
            activeTab === 'calc' && !isOrder
              ? 'text-[#0039A2] font-bold'
              : 'text-slate-500 hover:text-[#041238] font-medium'
          }`}
        >
          <div className={`p-1 rounded-xl transition ${activeTab === 'calc' && !isOrder ? 'bg-[#E6F4FF] text-[#0058D4]' : ''}`}>
            <Calculator className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight">Configure</span>
        </a>

        {/* 4. Studio */}
        <a
          href="/#customizer-section"
          onClick={() => {
            triggerHapticTap();
            setActiveTab('studio');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] gap-0.5 py-1 px-2 rounded-2xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 ${
            activeTab === 'studio' && !isOrder
              ? 'text-[#0039A2] font-bold'
              : 'text-slate-500 hover:text-[#041238] font-medium'
          }`}
        >
          <div className={`p-1 rounded-xl transition ${activeTab === 'studio' && !isOrder ? 'bg-[#E6F4FF] text-[#0058D4]' : ''}`}>
            <Palette className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight">Studio</span>
        </a>

        {/* 5. Direct Order */}
        <Link
          href="/order"
          onClick={() => {
            triggerHapticTap();
            setActiveTab('order');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] gap-0.5 py-1 px-2 rounded-2xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 ${
            isOrder
              ? 'text-[#0039A2] font-bold'
              : 'text-slate-500 hover:text-[#041238] font-medium'
          }`}
        >
          <div className={`relative p-1 rounded-xl transition ${isOrder ? 'bg-[#E6F4FF] text-[#0058D4]' : ''}`}>
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#3CD4FB] animate-pulse"></span>
          </div>
          <span className="text-[10px] tracking-tight">Order</span>
        </Link>

      </div>
    </nav>
  );
}
