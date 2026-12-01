'use client';

import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Smartphone, 
  RefreshCw, 
  CheckCircle2, 
  Power, 
  Send, 
  Bot, 
  Radio, 
  Check, 
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';

interface BaileysLog {
  id: string;
  timestamp: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface BaileysState {
  status: 'disconnected' | 'connecting' | 'connected';
  qr: string | null;
  rawQr: string | null;
  user: { id: string; name?: string } | null;
  autoReply: boolean;
  logs: BaileysLog[];
  lastActive: string;
}

interface BaileysTerminalProps {
  flashToast: (msg: string, type?: 'success' | 'info') => void;
}

export default function BaileysTerminal({ flashToast }: BaileysTerminalProps) {
  const [baileysState, setBaileysState] = useState<BaileysState>({
    status: 'disconnected',
    qr: null,
    rawQr: null,
    user: null,
    autoReply: true,
    logs: [],
    lastActive: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [recipientPhone, setRecipientPhone] = useState('03373714845');
  const [messageBody, setMessageBody] = useState('Assalam-o-Alaikum! Executive Packs factory se quotation and dieline proof update.');
  const [isSending, setIsSending] = useState(false);

  // Poll Baileys state every 2.5s
  useEffect(() => {
    let isMounted = true;

    const fetchState = async (autoStart = false) => {
      try {
        const res = await fetch(`/api/baileys${autoStart ? '?autoStart=true' : ''}`);
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted) {
          setBaileysState(data);
        }
      } catch {
        // silent
      }
    };

    fetchState(true); // auto-start socket to generate QR immediately

    const interval = setInterval(() => {
      fetchState(false);
    }, 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleStart = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/baileys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      });
      const data = await res.json();
      if (data.state) {
        setBaileysState(data.state);
        flashToast('Baileys WhatsApp socket launched! Generating fresh QR...');
      }
    } catch (e) {
      flashToast('Failed to start WhatsApp socket: ' + String(e), 'info');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to log out and unlink this WhatsApp device?')) return;
    try {
      setIsLoading(true);
      const res = await fetch('/api/baileys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disconnect' })
      });
      const data = await res.json();
      if (data.state) {
        setBaileysState(data.state);
        flashToast('WhatsApp device unlinked successfully.');
      }
    } catch (e) {
      flashToast('Failed to disconnect: ' + String(e), 'info');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAutoReply = async () => {
    try {
      const res = await fetch('/api/baileys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle_autoreply' })
      });
      const data = await res.json();
      if (data.state) {
        setBaileysState(data.state);
        flashToast(`Automated WhatsApp response is now ${data.autoReply ? 'ON' : 'OFF'}`);
      }
    } catch (e) {
      flashToast('Failed to toggle auto-reply: ' + String(e), 'info');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientPhone.trim() || !messageBody.trim()) {
      flashToast('Please enter both phone number and message.', 'info');
      return;
    }
    try {
      setIsSending(true);
      const res = await fetch('/api/baileys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          to: recipientPhone,
          message: messageBody
        })
      });
      const data = await res.json();
      if (data.success) {
        flashToast(`Message sent successfully to ${recipientPhone}!`);
        if (data.state) setBaileysState(data.state);
      } else {
        flashToast(`Send failed: ${data.error || 'Unknown error'}`, 'info');
      }
    } catch (err) {
      flashToast(`Failed to send message: ${String(err)}`, 'info');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 w-full">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#041238] tracking-tight">
                  WhatsApp Baileys Web Gateway
                </h1>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  v7 Multi-Device
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Scan QR code to authorize official WhatsApp session. Dispatch quotes, dieline dockets &amp; auto-replies.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleToggleAutoReply}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border whitespace-nowrap shrink-0 ${
              baileysState.autoReply
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
            title="Toggle instant welcome auto-response for incoming customer messages"
          >
            <Bot className="w-3.5 h-3.5 shrink-0" />
            <span>Auto-Reply: {baileysState.autoReply ? 'ON' : 'OFF'}</span>
          </button>

          {baileysState.status === 'connected' ? (
            <button
              onClick={handleDisconnect}
              disabled={isLoading}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Power className="w-3.5 h-3.5 shrink-0" />
              <span>Disconnect Session</span>
            </button>
          ) : (
            <button
              onClick={handleStart}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{baileysState.status === 'connecting' ? 'Refresh QR Code' : 'Generate WhatsApp QR'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Ribbon */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className={`w-3 h-3 rounded-full ${
            baileysState.status === 'connected'
              ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
              : baileysState.status === 'connecting'
              ? 'bg-[#0058D4] animate-ping'
              : 'bg-slate-400'
          }`}></span>
          <div>
            <span className="font-bold text-[#041238] uppercase tracking-wider font-mono text-[11px]">
              Connection Status:
            </span>
            <span className={`ml-2 font-extrabold ${
              baileysState.status === 'connected'
                ? 'text-emerald-700'
                : baileysState.status === 'connecting'
                ? 'text-[#0058D4]'
                : 'text-slate-500'
            }`}>
              {baileysState.status === 'connected'
                ? `Connected (Phone: +${baileysState.user?.id})`
                : baileysState.status === 'connecting'
                ? 'Awaiting QR Scan on Smartphone...'
                : 'Offline / Disconnected'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-500 text-[11px] font-mono">
          <span>Transport: WebSocket</span>
          <span>•</span>
          <span>Auth: Multi-File</span>
          <span>•</span>
          <span>Session: PK-01</span>
        </div>
      </div>

      {/* Main 2-Column Split: QR Scanner Terminal & Quick Dispatcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: QR Scan Terminal or Connected Dashboard (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 shadow-xs rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center justify-center min-h-[460px]">
          
          {baileysState.status === 'connected' ? (
            <div className="w-full space-y-6 py-6 animate-in fade-in">
              <div className="w-20 h-20 rounded-3xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>

              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active WhatsApp Multi-Device Session
                </span>
                <h3 className="text-2xl font-black text-[#041238] pt-2">
                  +{baileysState.user?.id}
                </h3>
                <p className="text-xs text-slate-500">
                  {baileysState.user?.name || 'Executive Packs Manufacturing Official'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Device Protocol:</span>
                  <span className="text-emerald-700 font-bold">WhatsApp Web Companion</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Automatic Responses:</span>
                  <span className={baileysState.autoReply ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                    {baileysState.autoReply ? 'Enabled (Active)' : 'Disabled'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Status:</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Online &amp; Listening
                  </span>
                </div>
              </div>

              <button
                onClick={handleDisconnect}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer whitespace-nowrap"
              >
                Log Out / Change Linked Phone
              </button>
            </div>
          ) : baileysState.status === 'connecting' && baileysState.qr ? (
            <div className="space-y-6 w-full animate-in fade-in">
              <div className="space-y-1 text-center">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE]">
                  Point Smartphone Camera Below
                </span>
                <h3 className="text-xl font-black text-[#041238] pt-2">
                  Scan WhatsApp Web QR Code
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Open WhatsApp on your phone, navigate to <strong>Linked Devices</strong>, and scan this QR code to link your account.
                </p>
              </div>

              {/* The QR Image */}
              <div className="relative inline-block mx-auto p-4 rounded-3xl bg-white shadow-lg border-2 border-[#BFDBFE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={baileysState.qr}
                  alt="Scan WhatsApp Baileys QR Code"
                  className="w-64 h-64 sm:w-72 sm:h-72 object-contain rounded-xl"
                />
              </div>

              {/* Instructions Steps */}
              <div className="grid grid-cols-3 gap-2 text-left max-w-md mx-auto pt-2">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                  <span className="text-[#0058D4] font-bold block mb-1">1. Open WhatsApp</span>
                  <span className="text-slate-600">Go to Settings &gt; Linked Devices.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                  <span className="text-[#0058D4] font-bold block mb-1">2. Tap Link</span>
                  <span className="text-slate-600">Tap &ldquo;Link a Device&rdquo; button.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                  <span className="text-[#0058D4] font-bold block mb-1">3. Scan QR</span>
                  <span className="text-slate-600">Aim camera at this box.</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleStart}
                  disabled={isLoading}
                  className="text-xs font-mono font-bold text-[#0058D4] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3 h-3 shrink-0" />
                  <span>QR not scanning? Click here to refresh</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 py-10 max-w-sm mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#0058D4] mx-auto">
                <Smartphone className="w-8 h-8 text-[#0058D4]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#041238] mb-1">
                  No Active WhatsApp Session
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Click the button below to initialize the Baileys multi-device gateway and display your pairing QR code.
                </p>
              </div>
              <button
                onClick={handleStart}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Launch Baileys &amp; Generate QR</span>
              </button>
            </div>
          )}

        </div>

        {/* Right Column: Direct Dispatcher & Message Testing (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Direct Dispatcher Form */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
              <Send className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-[#041238] uppercase tracking-wider">
                Send Message via Linked WhatsApp
              </h3>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 font-mono">
                  Recipient WhatsApp Number (Pakistan or International)
                </label>
                <input
                  type="text"
                  required
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="e.g. 03373714845 or 923373714845"
                  className="w-full bg-white border border-slate-200 focus:border-[#0058D4] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Local 03xx numbers are automatically formatted to Pakistan international format (+92).
                </span>
              </div>

              {/* Quick Template Chips */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase font-mono">
                  Quick Presets:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMessageBody(
                      'Assalam-o-Alaikum! Executive Packs se baat kar raha hoon. Aapka custom CAD dieline proof ready hai, review ke liye WhatsApp par share kar rahe hain.'
                    )}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-[#EFF6FF] text-[11px] font-semibold text-slate-700 hover:text-[#011C6B] border border-slate-200 hover:border-[#BFDBFE] cursor-pointer whitespace-nowrap shrink-0 transition"
                  >
                    CAD Dieline Proof
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageBody(
                      'Assalam-o-Alaikum! Executive Packs factory se aapke 5,000 Gable Boxes ka order confirm ho gaya hai aur production queue mein lag chuka hai. Dispatch timeline 5 days hai.'
                    )}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-[#EFF6FF] text-[11px] font-semibold text-slate-700 hover:text-[#011C6B] border border-slate-200 hover:border-[#BFDBFE] cursor-pointer whitespace-nowrap shrink-0 transition"
                  >
                    Wholesale Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageBody(
                      'Dear Client, aapka Executive Packs physical sample box dispatch ho chuka hai. Tracking details shortly share kar di jayengi.'
                    )}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-[#EFF6FF] text-[11px] font-semibold text-slate-700 hover:text-[#011C6B] border border-slate-200 hover:border-[#BFDBFE] cursor-pointer whitespace-nowrap shrink-0 transition"
                  >
                    Sample Box Dispatch
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 font-mono">
                  Message Body
                </label>
                <textarea
                  rows={4}
                  required
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Type WhatsApp message here..."
                  className="w-full bg-white border border-slate-200 focus:border-[#0058D4] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-sans resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSending || baileysState.status !== 'connected'}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 whitespace-nowrap ${
                  baileysState.status === 'connected'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                    <span>Transmitting via Baileys WebSocket...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {baileysState.status === 'connected'
                        ? 'Send Message via Official WhatsApp'
                        : 'Scan QR Code First to Send'}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Auto-Responder Preview Card */}
          <div className="bg-white border border-slate-200 shadow-xs rounded-3xl p-5 text-xs text-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#041238] flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-emerald-600" />
                Automated 24/7 Factory Responder
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                baileysState.autoReply 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
              }`}>
                {baileysState.autoReply ? 'ACTIVE' : 'MUTED'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Jab koi naya customer aap ke connected WhatsApp number par message karega, to system foran Executive Packs ka official welcome message aur packaging catalog lines send kar dega.
            </p>
          </div>

        </div>

      </div>

      {/* Bottom: Real-Time Event Stream Terminal */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-[#041238]">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Live Baileys WebSocket Event Console</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            Auto-logging real-time scans &amp; messages
          </span>
        </div>

        <div className="h-44 overflow-y-auto space-y-1.5 text-xs p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono">
          {baileysState.logs && baileysState.logs.length > 0 ? (
            baileysState.logs.map((log) => (
              <div key={log.id} className="flex items-start gap-2.5 py-0.5">
                <span className="text-slate-400 text-[11px] shrink-0 font-bold">
                  [{log.timestamp}]
                </span>
                <span className={`text-[11px] leading-tight ${
                  log.type === 'success'
                    ? 'text-emerald-400 font-semibold'
                    : log.type === 'error'
                    ? 'text-rose-400'
                    : log.type === 'warning'
                    ? 'text-[#3CD4FB]'
                    : 'text-slate-200'
                }`}>
                  {log.text}
                </span>
              </div>
            ))
          ) : (
            <div className="text-slate-400 text-xs py-4 text-center">
              Listening for incoming socket events...
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
