'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { 
  Mic, 
  Volume2, 
  VolumeX, 
  X, 
  Send, 
  ArrowRight, 
  RotateCcw,
  Bot,
  Languages,
  Loader2,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  speechText?: string;
  options?: string[];
  recommendation?: {
    productId: string;
    productName: string;
    image: string;
    estimatedPrice?: string;
    reason: string;
  };
}

export default function AIAgentConsultant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedUrduVoice, setSelectedUrduVoice] = useState<'ur-PK-AsadNeural' | 'ur-PK-UzmaNeural'>('ur-PK-AsadNeural');
  const [voiceAccent, setVoiceAccent] = useState<'desi' | 'global'>('desi');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [inputQuery, setInputQuery] = useState('');

  // Mic Recognition Language ('ur-PK' for Urdu, 'hi-IN' for Roman/Hindustani, 'en-US' for English)
  const [micLang, setMicLang] = useState<'ur-PK' | 'hi-IN' | 'en-US'>('ur-PK');

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: 'السلام علیکم! ایگزیکٹو پیکس میں خوش آمدید۔ میں آپ کا AI پیکیجنگ اسسٹنٹ ہوں۔ آپ مجھ سے باکسز، کسٹم سائز، پرنٹنگ اور ڈائریکٹ واٹس ایپ آرڈر کے بارے میں پوچھ سکتے ہیں۔',
      speechText: 'السلام علیکم! ایگزیکٹو پیکس میں خوش آمدید۔ میں آپ کا اے آئی اسسٹنٹ ہوں۔ آپ مجھ سے پیکیجنگ میٹریل، کسٹم سائز، یا ڈائریکٹ واٹس ایپ آرڈر کے بارے میں پوچھ سکتے ہیں۔',
      options: [
        'بیکری و کیک باکسز (Bakery Boxes)',
        'ای کامرس میلر باکسز (E-Commerce Mailers)',
        'پرفیوم و بوٹل ٹیوب (Perfume Tubes)',
        'شپنگ کارٹن باکسز (5-Ply Cartons)',
        'کسٹم سائز اور پرنٹنگ گائیڈ',
        'فزیکل سیمپل باکس منگوائیں',
      ],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const silenceTimerRef = useRef<any>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSpeaking, isThinking]);

  // Load browser TTS voices reliably on mount
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        setAvailableVoices(v);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  // Pick best natural voice based on user's preference
  const getBestVoice = () => {
    if (availableVoices.length === 0) return null;

    if (voiceAccent === 'desi') {
      // 1. Urdu Voice (e.g. Microsoft Asad, Uzma)
      const urdu = availableVoices.find(v => 
        v.lang.toLowerCase().startsWith('ur') || 
        v.name.toLowerCase().includes('asad') || 
        v.name.toLowerCase().includes('uzma') ||
        v.name.toLowerCase().includes('pakistan')
      );
      if (urdu) return urdu;

      // 2. Hindi Natural Voice (e.g. Microsoft Swara, Madhur, Google हिन्दी)
      const hindi = availableVoices.find(v => 
        v.lang.toLowerCase().startsWith('hi') || 
        v.name.toLowerCase().includes('swara') || 
        v.name.toLowerCase().includes('madhur') || 
        v.name.toLowerCase().includes('hindi')
      );
      if (hindi) return hindi;

      // 3. Indian English Natural Voice (e.g. Microsoft Neerja, Prabhat, Google English India)
      const indEng = availableVoices.find(v => 
        v.lang.toLowerCase() === 'en-in' || 
        v.name.toLowerCase().includes('india') || 
        v.name.toLowerCase().includes('neerja') || 
        v.name.toLowerCase().includes('prabhat')
      );
      if (indEng) return indEng;
    }

    // Global Natural / Neural English Voice
    const natural = availableVoices.find(v => 
      (v.name.includes('Natural') || v.name.includes('Neural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Jenny')) && 
      v.lang.toLowerCase().startsWith('en')
    );
    if (natural) return natural;

    return availableVoices.find(v => v.lang.toLowerCase().startsWith('en')) || availableVoices[0];
  };

  // Stop ongoing speech (both ElevenLabs audio and browser TTS)
  const stopAllSpeech = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Text to Speech Engine (Speaks naturally using ElevenLabs AI Voice with browser fallback)
  const speakText = async (text: string, customSpeechText?: string) => {
    if (!voiceEnabled || typeof window === 'undefined') return;
    
    // Stop any ongoing speech
    stopAllSpeech();

    const textToSpeak = customSpeechText || text;
    const cleanText = textToSpeak
      .replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s+/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();
    
    if (!cleanText) return;

    // 1. Edge-TTS Pakistani Urdu Neural Voice (ur-PK-AsadNeural or ur-PK-UzmaNeural) via /api/tts
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: cleanText,
          voice: selectedUrduVoice 
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        if (audioBlob.size > 200) {
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          currentAudioRef.current = audio;

          audio.onplay = () => {
            setIsSpeaking(true);
          };

          audio.onended = () => {
            setIsSpeaking(false);
            URL.revokeObjectURL(audioUrl);
            currentAudioRef.current = null;
          };

          audio.onerror = () => {
            setIsSpeaking(false);
            URL.revokeObjectURL(audioUrl);
            currentAudioRef.current = null;
          };

          await audio.play();
          return;
        }
      }
    } catch (err) {
      console.warn('Edge-TTS service unavailable, falling back to local speech:', err);
    }

    // 2. Secondary Fallback: Browser Web Speech API
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const matchedVoice = getBestVoice();
      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } else {
      setIsSpeaking(false);
    }
  };

  // Setup Speech Recognition (Mic Input)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = micLang;

        recognition.onresult = (event: any) => {
          let interim = '';
          let final = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }

          const currentSpoken = (final || interim).trim();
          if (currentSpoken) {
            setInputQuery(currentSpoken);
          }

          // Smart auto-finalize: if user pauses speaking for 1000ms, stop mic to trigger instant response
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          if (interim.trim() && !final.trim()) {
            silenceTimerRef.current = setTimeout(() => {
              if (recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch {}
              }
            }, 1000);
          }

          if (final.trim()) {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            setIsListening(false);
            handleUserResponse(final.trim());
          }
        };

        recognition.onerror = () => {
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          setIsListening(false);
        };
        recognition.onend = () => {
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [availableVoices, voiceAccent, micLang]);

  // Toggle Mic
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser. You can type or click options.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = micLang;
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  // Welcome speech when opened
  const handleOpenWidget = () => {
    setIsOpen(true);
    if (!hasGreeted) {
      setHasGreeted(true);
      speakText(
        messages[0].text,
        messages[0].speechText
      );
    }
  };

  // Reset conversation
  const handleReset = () => {
    stopAllSpeech();
    const welcomeMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'ai',
      text: 'السلام علیکم! میں ایگزیکٹو پیکس AI ہوں۔ آپ مجھ سے پیکیجنگ، کسٹم سائز، پرنٹنگ یا ڈائریکٹ واٹس ایپ آرڈر کے بارے میں لائیو پوچھ سکتے ہیں۔',
      speechText: 'السلام علیکم! میں ایگزیکٹو پیکس اے آئی ہوں۔ آپ پیکیجنگ تفصیلات یا ڈائریکٹ واٹس ایپ آرڈر کے بارے میں پوچھ سکتے ہیں۔',
      options: [
        'بیکری و کیک باکسز',
        'ای کامرس میلر باکسز',
        'پرفیوم و بوٹل ٹیوب',
        'شپنگ کارٹن باکسز',
        'ڈائریکٹ واٹس ایپ آرڈر',
      ],
    };
    setMessages([welcomeMsg]);
    speakText(welcomeMsg.text, welcomeMsg.speechText);
  };

  // Live AI Response Handler (Communicates with /api/ai-agent)
  const handleUserResponse = async (text: string) => {
    if (!text.trim() || isThinking) return;

    // 1. Add User Message to Chat
    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text,
    };
    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsThinking(true);

    // Stop ongoing speech
    stopAllSpeech();

    try {
      // Build conversation history
      const history = messages.slice(-6).map(m => ({
        sender: m.sender,
        text: m.text,
      }));

      // Call Live Backend AI Route
      const res = await fetch('/api/ai-agent', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          history,
        }),
      });

      const data = await res.json();
      setIsThinking(false);

      if (data && data.text) {
        // Smart dynamic follow-up options
        let dynamicOptions: string[] = [];
        const lower = text.toLowerCase();
        if (lower.includes('sample') || lower.includes('check')) {
          dynamicOptions = ['Order Physical Sample Box', 'Delivery Lead Time?', 'Custom Dimensions'];
        } else if (lower.includes('price') || lower.includes('rate') || lower.includes('cost') || lower.includes('discount')) {
          dynamicOptions = ['Order on WhatsApp Directly', 'Standard Sizes', 'Delivery Lead Time?'];
        } else if (data.recommendation) {
          dynamicOptions = ['Order on WhatsApp', 'Order Sample Box', 'Dusri packaging category dekhni hai'];
        } else {
          dynamicOptions = ['Direct WhatsApp Order', 'Delivery Lead Time', 'Order Sample Box', 'Custom Logo Finish'];
        }

        const aiMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.text,
          speechText: data.speech || data.text,
          recommendation: data.recommendation,
          options: dynamicOptions,
        };

        setMessages(prev => [...prev, aiMsg]);
        speakText(data.text, data.speech);
      }
    } catch (err) {
      setIsThinking(false);
      const fallbackMsg: Message = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: 'آپ کی بات سمجھ آگئی ہے! ایگزیکٹو پیکس براہ راست فیکٹری مینوفیکچرر ہے۔ آپ کو کس سائز اور تعداد میں باکس چاہیے؟ آرڈر کے لیے براہ راست واٹس ایپ (+92 337 3714845) یا کال (0331 4444855) پر رابطہ کریں۔',
        speechText: 'آپ کی بات سمجھ آگئی ہے! ایگزیکٹو پیکس براہ راست فیکٹری ہے۔ آپ کو کتنی مقدار میں باکس چاہیے؟',
        options: ['Direct WhatsApp Order', 'ڈیلیوری ٹائم', 'سیمپل باکس آرڈر'],
      };
      setMessages(prev => [...prev, fallbackMsg]);
      speakText(fallbackMsg.text, fallbackMsg.speechText);
    }
  };

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/order') || pathname === '/offline') {
    return null;
  }

  return (
    <>
      {/* Floating Trigger Button (Bottom Left, Elevated above Mobile Bottom Nav with Safe Area) */}
      {!isOpen && (
        <button
          onClick={handleOpenWidget}
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 sm:bottom-6 sm:left-6 z-40 flex items-center justify-center w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-3 bg-[#011C6B] text-white rounded-full shadow-xl shadow-[#000A45]/30 hover:bg-[#0039A2] transition transform hover:scale-105 active:scale-95 group border border-[#3CD4FB]/40 gap-2.5 whitespace-nowrap"
          aria-label="Open Executive AI"
        >
          <div className="relative w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#0058D4] flex items-center justify-center text-white font-bold shadow-md shrink-0 ring-1 ring-[#3CD4FB]/60">
            <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#3CD4FB] border border-[#011C6B] animate-pulse"></span>
          </div>
          <div className="text-left hidden sm:block pr-1 whitespace-nowrap">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white block whitespace-nowrap">
              Executive AI
            </span>
            <p className="text-[10px] text-[#7DD3FC] leading-tight whitespace-nowrap">
              Urdu Voice Agent
            </p>
          </div>
        </button>
      )}

      {/* Main AI Agent Modal Window */}
      {isOpen && (
        <div className="fixed bottom-16 sm:bottom-6 left-2 right-2 sm:left-6 sm:right-auto z-50 w-auto sm:w-[440px] max-h-[84vh] h-[580px] sm:h-[620px] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-300 overflow-hidden animate-fade-in">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-[#000A45] via-[#011C6B] to-[#0039A2] text-white p-3.5 flex items-center justify-between border-b border-white/15 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-xl bg-[#0058D4] flex items-center justify-center text-white shadow-md ring-1 ring-[#3CD4FB]/50">
                <Bot className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#3CD4FB] border-2 border-[#011C6B]"></span>
              </div>
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Executive Packs AI
                </h3>
                <p className="text-[10px] text-sky-200">
                  {isSpeaking ? 'Speaking...' : isThinking ? 'Thinking...' : 'Online'}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5">
              {/* Urdu Edge-TTS Voice Toggle (Asad vs Uzma) */}
              <button
                onClick={() => {
                  const nextVoice = selectedUrduVoice === 'ur-PK-AsadNeural' ? 'ur-PK-UzmaNeural' : 'ur-PK-AsadNeural';
                  setSelectedUrduVoice(nextVoice);
                  stopAllSpeech();
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition border whitespace-nowrap shrink-0 ${
                  selectedUrduVoice === 'ur-PK-AsadNeural'
                    ? 'bg-[#000A45]/70 text-[#3CD4FB] border-[#3CD4FB]/45 hover:bg-[#0058D4]'
                    : 'bg-indigo-950/80 text-indigo-200 border-indigo-400/50 hover:bg-indigo-900'
                }`}
                title="Toggle Pakistani Urdu Voice: Asad (Male) / Uzma (Female)"
              >
                <span>🎙️</span>
                <span>{selectedUrduVoice === 'ur-PK-AsadNeural' ? 'Asad (Male)' : 'Uzma (Female)'}</span>
              </button>

              {/* Voice Mute / Unmute */}
              <button
                onClick={() => {
                  if (voiceEnabled) {
                    stopAllSpeech();
                  }
                  setVoiceEnabled(!voiceEnabled);
                }}
                className={`p-1.5 rounded-lg transition ${voiceEnabled ? 'bg-[#000A45]/70 text-[#3CD4FB] hover:bg-[#0058D4]' : 'text-slate-300 hover:bg-white/10'}`}
                title={voiceEnabled ? 'Mute Voice' : 'Enable Voice'}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {/* Reset Conversation */}
              <button
                onClick={handleReset}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                title="Restart Chat"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  stopAllSpeech();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                title="Minimize Agent"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Sound Wave Animation (When AI is speaking with Edge-TTS) */}
          {isSpeaking && (
            <div className="bg-[#E6F4FF] border-b border-[#BAE6FD] px-4 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-[#0058D4] animate-pulse" />
                <span className="text-[10px] font-bold text-[#0039A2]">
                  Speaking via {selectedUrduVoice === 'ur-PK-AsadNeural' ? 'Asad (Male Urdu)' : 'Uzma (Female Urdu)'}...
                </span>
              </div>
              <div className="flex items-center gap-1 h-3">
                <span className="w-1 bg-[#0058D4] rounded-full animate-bounce h-2"></span>
                <span className="w-1 bg-[#0058D4] rounded-full animate-bounce h-3 delay-75"></span>
                <span className="w-1 bg-[#0058D4] rounded-full animate-bounce h-1.5 delay-150"></span>
                <span className="w-1 bg-[#0058D4] rounded-full animate-bounce h-2.5 delay-100"></span>
              </div>
            </div>
          )}

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#F5F8FF]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-start gap-2 max-w-[88%]">
                  {msg.sender === 'ai' && (
                    <div className="w-6 h-6 rounded-lg bg-[#011C6B] text-white flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      <Bot className="w-3.5 h-3.5 text-[#3CD4FB]" />
                    </div>
                  )}

                  <div>
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-sm ${
                        msg.sender === 'user'
                          ? 'bg-[#0039A2] text-white rounded-tr-none'
                          : 'bg-white text-[#041238] border border-slate-200 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* AI Product Recommendation Card */}
                    {msg.recommendation && (
                      <div className="mt-2.5 p-3 rounded-2xl bg-[#EBF5FF] border border-[#99D6FF] flex items-center gap-3 shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={msg.recommendation.image}
                          alt={msg.recommendation.productName}
                          className="w-14 h-14 rounded-xl object-cover border border-[#BAE6FD]"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-[#0058D4]">
                            Recommended Box Line
                          </span>
                          <h4 className="text-xs font-bold text-[#041238] truncate">
                            {msg.recommendation.productName}
                          </h4>
                          <p className="text-[10px] text-slate-600 line-clamp-1">
                            {msg.recommendation.reason}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-[11px] font-extrabold text-emerald-700 whitespace-nowrap">
                              Factory Direct
                            </span>
                            <a
                              href={`https://wa.me/923373714845?text=${encodeURIComponent(
                                `Assalam-o-Alaikum Executive Packs! Please guide me on ${msg.recommendation.productName}.\n- Box Photo: ${typeof window !== 'undefined' ? window.location.origin : ''}/box/${encodeURIComponent(msg.recommendation.productId)}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                if (msg.recommendation) {
                                  void fetch('/api/order-whatsapp', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      productImage: msg.recommendation.image,
                                      caption: `Assalam-o-Alaikum Executive Packs! Customer inquired via Executive AI for: ${msg.recommendation.productName}`,
                                    }),
                                    keepalive: true,
                                  }).catch(() => {});
                                }
                              }}
                              className="text-[10px] font-bold text-[#0058D4] hover:text-[#0039A2] flex items-center gap-0.5 underline whitespace-nowrap shrink-0"
                            >
                              Order on WhatsApp <ArrowRight className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Quick Options Chips */}
                    {msg.options && msg.options.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleUserResponse(opt)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-slate-300 text-slate-700 hover:border-[#0058D4] hover:bg-[#E6F4FF] hover:text-[#0039A2] transition shadow-xs text-left whitespace-nowrap"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Thinking / Processing Bubble */}
            {isThinking && (
              <div className="flex items-center gap-2 text-slate-500 text-xs py-1">
                <div className="w-6 h-6 rounded-lg bg-[#011C6B] text-white flex items-center justify-center shrink-0 text-[10px]">
                  <Bot className="w-3.5 h-3.5 text-[#3CD4FB]" />
                </div>
                <div className="bg-white px-3.5 py-2 rounded-2xl border border-slate-200 flex items-center gap-2 shadow-sm">
                  <Loader2 className="w-3.5 h-3.5 text-[#0058D4] animate-spin" />
                  <span className="text-xs font-medium text-slate-600">
                    Calculating packaging specifications...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Live Mic Listening Visual Banner */}
          {isListening && (
            <div className="px-4 py-2 bg-rose-50 border-t border-rose-200 flex items-center justify-between text-xs text-rose-800 shrink-0">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
                <span className="font-bold">Listening:</span>
                <span className="italic truncate text-rose-950 font-medium">
                  {inputQuery ? `"${inputQuery}"` : 'Bolain, main sun raha hoon...'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (recognitionRef.current) recognitionRef.current.stop();
                  setIsListening(false);
                  if (inputQuery.trim()) {
                    handleUserResponse(inputQuery);
                  }
                }}
                className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold hover:bg-rose-700 shrink-0 ml-2 whitespace-nowrap"
              >
                Send
              </button>
            </div>
          )}

          {/* Footer Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUserResponse(inputQuery);
              }}
              className="flex items-center gap-1.5"
            >
              {/* Mic Language Selector Pill */}
              <button
                type="button"
                onClick={() => {
                  const cycle: ('ur-PK' | 'hi-IN' | 'en-US')[] = ['ur-PK', 'hi-IN', 'en-US'];
                  const nextIdx = (cycle.indexOf(micLang) + 1) % cycle.length;
                  setMicLang(cycle[nextIdx]);
                }}
                className="px-1.5 py-1.5 rounded-lg text-[9px] font-extrabold uppercase bg-slate-100 hover:bg-[#E6F4FF] text-slate-700 border border-slate-300 transition shrink-0 whitespace-nowrap"
                title="Click to switch mic language (Urdu, Roman Hindustani, or English)"
              >
                {micLang === 'ur-PK' ? 'اردو' : micLang === 'hi-IN' ? 'Roman' : 'EN'}
              </button>

              {/* Mic Speech Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2.5 rounded-full transition shrink-0 ${
                  isListening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-slate-100 text-slate-700 hover:bg-[#E6F4FF] hover:text-[#0039A2] border border-slate-200'
                }`}
                title={isListening ? 'Listening... click to stop' : 'Click to Speak via Mic'}
              >
                <Mic className="w-4 h-4" />
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={isListening ? 'Listening to your voice...' : 'Ask about packaging, custom sizes, MOQ, rates...'}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#041238] bg-[#F5F8FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0058D4]"
              />

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!inputQuery.trim() || isThinking}
                className="p-2.5 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] disabled:opacity-40 text-white transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1 font-medium">
              <span>Ask about perfume boxes, custom sizes, delivery, sample, or WhatsApp order</span>
              <span>Executive Packs B2B</span>
            </div>
          </div>

        </div>
      )}
    </>
  );
}
