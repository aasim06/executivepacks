'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Download,
  RefreshCw,
  Share,
  PlusSquare,
  WifiOff,
  Wifi,
  X,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_STORAGE_KEY = 'ep_pwa_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

function isIosSafariBrowser(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  return isIOS && isSafari;
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone)
  );
}

export default function PWAProvider() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  // Network & SW update state
  const [isOffline, setIsOffline] = useState(false);
  const [backOnlineToast, setBackOnlineToast] = useState(false);
  const [updateWaitingWorker, setUpdateWaitingWorker] = useState<ServiceWorker | null>(null);
  const wasOfflineRef = useRef(false);

  // Installation prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstallReady, setIsIosInstallReady] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallCard, setShowInstallCard] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  // Subtle top route progress bar
  const [navProgress, setNavProgress] = useState(0);
  const prevPathRef = useRef(pathname);

  // Track route changes cleanly with subtle 2px progress animation
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    setNavProgress(68);
    const t1 = setTimeout(() => setNavProgress(100), 120);
    const t2 = setTimeout(() => setNavProgress(0), 340);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  // Register Service Worker & wire update detection + network connectivity status
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone = isRunningStandalone();
    setIsInstalled(standalone);

    if (!navigator.onLine) {
      setIsOffline(true);
      wasOfflineRef.current = true;
    }

    const handleOnline = () => {
      setIsOffline(false);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setBackOnlineToast(true);
        setTimeout(() => setBackOnlineToast(false), 3500);
      }
    };

    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          if (reg.waiting) {
            setUpdateWaitingWorker(reg.waiting);
          }

          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                setUpdateWaitingWorker(installing);
              }
            });
          });
        })
        .catch(() => {
          // Graceful fallback on restricted browsing contexts
        });

      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, []);

  // Capture native beforeinstallprompt & iOS Safari install eligibility
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isRunningStandalone()) {
      setIsInstalled(true);
      return;
    }

    let dismissedRecently = false;
    try {
      const ts = Number(localStorage.getItem(DISMISS_STORAGE_KEY) || 0);
      if (ts && Date.now() - ts < DISMISS_COOLDOWN_MS) {
        dismissedRecently = true;
      }
    } catch {
      dismissedRecently = false;
    }

    let timerId: ReturnType<typeof setTimeout> | null = null;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(promptEvent);

      if (!dismissedRecently) {
        timerId = setTimeout(() => {
          setShowInstallCard(true);
        }, 8500);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallCard(false);
      setDeferredPrompt(null);
      setIsIosInstallReady(false);
    };

    const handleManualInstallTrigger = () => {
      if (isRunningStandalone()) return;
      if (deferredPrompt || isIosSafariBrowser()) {
        setShowInstallCard(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('ep_open_install_prompt', handleManualInstallTrigger);

    // Check iOS Safari eligibility (Safari doesn't fire beforeinstallprompt)
    if (isIosSafariBrowser()) {
      setIsIosInstallReady(true);
      if (!dismissedRecently) {
        timerId = setTimeout(() => {
          setShowInstallCard(true);
        }, 10000);
      }
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('ep_open_install_prompt', handleManualInstallTrigger);
    };
  }, [deferredPrompt]);

  const handleDismissInstall = () => {
    setShowInstallCard(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore quota errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      setIsInstalling(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(10);
      }
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setShowInstallCard(false);
      } else {
        handleDismissInstall();
      }
      setDeferredPrompt(null);
    } finally {
      setIsInstalling(false);
    }
  };

  const handleApplyUpdate = () => {
    if (!updateWaitingWorker) return;
    updateWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
  };

  const canRenderInstallCard =
    !isAdmin && !isInstalled && showInstallCard && (Boolean(deferredPrompt) || isIosInstallReady);

  return (
    <>
      {/* Subtle App-Like Route Progress Indicator */}
      {navProgress > 0 && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-[100] h-[2.5px] pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-[#0058D4] via-[#3CD4FB] to-[#6BE0FC] transition-all duration-200 ease-out shadow-[0_0_8px_#3CD4FB]"
            style={{ width: `${navProgress}%` }}
          />
        </div>
      )}

      {/* Offline Status Banner */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[calc(3.75rem+env(safe-area-inset-top))] sm:top-[4.5rem] left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-1.5rem)] max-w-md bg-[#03153B]/95 backdrop-blur-xl text-white border border-[#3CD4FB]/35 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-xl bg-[#0039A2]/60 border border-[#3CD4FB]/40 flex items-center justify-center shrink-0">
              <WifiOff className="w-3.5 h-3.5 text-[#3CD4FB]" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-white leading-tight">
                You are offline
              </p>
              <p className="text-[10px] text-slate-300 truncate">
                Viewing saved catalog • WhatsApp &amp; AI require internet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-2.5 py-1.5 rounded-lg bg-[#3CD4FB] hover:bg-[#6BE0FC] text-[#021236] font-extrabold text-[10px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition"
          >
            <RefreshCw className="w-3 h-3 shrink-0" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Back Online Confirmation Pill */}
      {backOnlineToast && !isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[calc(3.75rem+env(safe-area-inset-top))] sm:top-[4.5rem] left-1/2 -translate-x-1/2 z-[90] bg-emerald-600 text-white rounded-full px-4 py-1.5 shadow-xl flex items-center gap-2 text-xs font-bold whitespace-nowrap animate-fade-in"
        >
          <Wifi className="w-3.5 h-3.5 shrink-0" />
          <span>Back online — All live features ready</span>
        </div>
      )}

      {/* Service Worker Update Ready Prompt */}
      {updateWaitingWorker && (
        <div
          role="alert"
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] sm:bottom-6 left-1/2 -translate-x-1/2 z-[85] w-[calc(100%-1.5rem)] max-w-sm bg-[#011C6B] text-white border border-[#3CD4FB]/45 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#3CD4FB] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">App Update Available</p>
              <p className="text-[10px] text-slate-300 truncate">Refresh to load latest catalog &amp; fixes</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="px-3 py-1.5 rounded-xl bg-[#3CD4FB] hover:bg-[#6BE0FC] text-[#021236] font-extrabold text-[11px] whitespace-nowrap shrink-0 transition"
          >
            Update
          </button>
        </div>
      )}

      {/* Smart Non-Intrusive PWA Install Banner (Android/Desktop Chrome/Edge & iOS Safari Guide) */}
      {canRenderInstallCard && (
        <aside
          aria-label="Install Executive Packs App"
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] sm:bottom-6 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-[80] bg-white text-[#041238] rounded-2xl border border-[#99D6FF] shadow-[0_18px_45px_-8px_rgba(1,28,107,0.35)] p-3.5 sm:p-4 animate-fade-in"
        >
          <button
            type="button"
            onClick={handleDismissInstall}
            aria-label="Dismiss install prompt"
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-start gap-3 pr-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon-96x96.png"
              alt="Executive Packs App Icon"
              className="w-12 h-12 rounded-xl border border-slate-200 shadow-sm shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider text-[#0039A2] bg-[#E6F4FF] px-2 py-0.5 rounded-full mb-1">
                <Smartphone className="w-2.5 h-2.5 shrink-0" />
                <span>Install App Experience</span>
              </div>
              <h3 className="text-xs sm:text-sm font-extrabold text-[#041238] leading-snug">
                Get Executive Packs on Your Home Screen
              </h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                Instant launch, offline box catalog access &amp; 1-tap WhatsApp reordering.
              </p>
            </div>
          </div>

          {deferredPrompt ? (
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleDismissInstall}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition whitespace-nowrap"
              >
                Not now
              </button>
              <button
                type="button"
                onClick={handleInstallClick}
                disabled={isInstalling}
                className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition active:scale-95 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                <span>{isInstalling ? 'Opening...' : 'Install App'}</span>
              </button>
            </div>
          ) : (
            /* iOS Safari Context-Aware 2-Step Home Screen Guide */
            <div className="mt-3 p-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200/90 text-[11px] text-slate-700 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <span className="w-5 h-5 rounded-full bg-[#011C6B] text-[#3CD4FB] text-[10px] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Tap <Share className="w-3.5 h-3.5 text-[#0058D4] inline" /> <strong>Share</strong> in Safari&apos;s toolbar
                </span>
              </div>
              <div className="flex items-center gap-2 font-semibold">
                <span className="w-5 h-5 rounded-full bg-[#011C6B] text-[#3CD4FB] text-[10px] font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Scroll and tap <PlusSquare className="w-3.5 h-3.5 text-[#0058D4] inline" /> <strong>&ldquo;Add to Home Screen&rdquo;</strong>
                </span>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
}
