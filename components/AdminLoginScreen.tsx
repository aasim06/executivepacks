'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';

interface AdminLoginScreenProps {
  onSuccess: (username: string) => void;
}

export default function AdminLoginScreen({ onSuccess }: AdminLoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          username: trimmedUser,
          password,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json?.ok) {
        setErrorMsg(json?.error || 'Invalid username or password.');
        setIsSubmitting(false);
        return;
      }

      onSuccess(String(json.username || trimmedUser));
    } catch {
      setErrorMsg('Unable to reach authentication server. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 68% 60% at 50% 25%, rgba(16, 118, 245, 0.28) 0%, rgba(3, 21, 59, 0.96) 68%), linear-gradient(155deg, #010D2B 0%, #031644 50%, #010E2E 100%)',
      }}
    >
      {/* Subtle Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(92, 225, 255, 0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(92, 225, 255, 0.6) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-[0_24px_70px_-12px_rgba(0,8,38,0.75)] border border-slate-200/80 p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="space-y-3 border-b border-slate-100 pb-5">
            <Link href="/" className="inline-block hover:opacity-95 transition">
              <BrandLogo variant="light" size="md" badgeText="ERP ADMIN" showTaglineLines />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                Admin Panel Sign In
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Enter your administrator username and password to access Executive Packs ERP &amp; CMS.
              </p>
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#041238] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0058D4] focus:ring-2 focus:ring-[#0058D4]/15 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#041238] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0058D4] focus:ring-2 focus:ring-[#0058D4]/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] disabled:opacity-60 text-white font-bold text-sm transition shadow-md shadow-[#011C6B]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#3CD4FB]" />
              <span>{isSubmitting ? 'Signing In...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0058D4] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
            <span className="font-mono text-[10px] text-slate-400 uppercase">
              Protected Session
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
