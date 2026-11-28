'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { WifiOff, RefreshCw, Home, ShoppingBag, Phone } from 'lucide-react';

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : false);
    const handleOnline = () => {
      setIsOnline(true);
      window.location.href = '/';
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#03153B] text-white flex flex-col items-center justify-center p-5 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(91, 224, 255, 0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(91, 224, 255, 0.55) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      <div className="relative z-10 max-w-md w-full bg-[#061A42]/95 border border-[#3CD4FB]/25 rounded-3xl p-6 sm:p-8 text-center shadow-2xl space-y-5">
        <div className="flex justify-center">
          <BrandLogo variant="dark" size="md" badgeText="OFFLINE" />
        </div>

        <div className="w-16 h-16 rounded-2xl bg-[#0039A2]/40 border border-[#3CD4FB]/35 flex items-center justify-center mx-auto">
          <WifiOff className="w-8 h-8 text-[#3CD4FB]" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-[#3CD4FB] bg-[#3CD4FB]/10 border border-[#3CD4FB]/30 px-3 py-1 rounded-full">
            {isOnline ? 'Connection Restored' : 'No Internet Connection'}
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white">
            You Are Currently Offline
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Previously visited pages remain accessible offline, while live WhatsApp handoff and AI voice replies require an internet connection.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full py-3 px-5 rounded-full bg-[#32D2FF] hover:bg-[#5BE0FF] text-[#021236] font-extrabold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>Retry Connection</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/"
              className="py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              <span>Cached Home</span>
            </Link>
            <Link
              href="/order"
              className="py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
              <span>Order Form</span>
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-white/15">
          <p className="text-[11px] text-slate-300 mb-2">
            Need urgent help without internet? Call our factory desk directly:
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-mono font-bold text-[#3CD4FB]">
            <a href="tel:+923314444855" className="inline-flex items-center gap-1.5 hover:underline whitespace-nowrap">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>0331 4444855 (Master)</span>
            </a>
            <a href="tel:+923373714845" className="inline-flex items-center gap-1.5 hover:underline whitespace-nowrap">
              <span>0337 3714845</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
