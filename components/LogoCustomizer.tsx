'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Download,
  Sparkles,
  Move,
  RotateCw,
  ZoomIn,
  RefreshCw,
  ArrowRight,
  ImagePlus,
} from 'lucide-react';

interface PresetBox {
  id: string;
  name: string;
  image: string;
  category: string;
  defaultPos: { x: number; y: number };
  defaultScale: number;
  defaultAngle: number;
  recommendedFinish: PrintFinish;
}

type PrintFinish = 'navy-ink' | 'gold-foil' | 'white-ink' | 'original';

const PRESET_BOXES: PresetBox[] = [
  {
    id: 'kraft-gable',
    name: 'Kraft Gable Box',
    image: '/assets/mockup-blank-kraft.jpg',
    category: 'Bakery & Takeout',
    defaultPos: { x: 0.43, y: 0.63 },
    defaultScale: 0.25,
    defaultAngle: 4,
    recommendedFinish: 'navy-ink',
  },
  {
    id: 'navy-rigid',
    name: 'Navy Magnetic Box',
    image: '/assets/mockup-blank-navy.jpg',
    category: 'Luxury Rigid',
    defaultPos: { x: 0.50, y: 0.41 },
    defaultScale: 0.24,
    defaultAngle: -5,
    recommendedFinish: 'gold-foil',
  },
  {
    id: 'white-rigid',
    name: 'White Two-Piece Box',
    image: '/assets/mockup-blank-white.jpg',
    category: 'Retail & Gift',
    defaultPos: { x: 0.39, y: 0.50 },
    defaultScale: 0.24,
    defaultAngle: 5,
    recommendedFinish: 'navy-ink',
  },
  {
    id: 'kraft-mailer',
    name: 'Corrugated Mailer',
    image: '/assets/mockup-blank-mailer.jpg',
    category: 'E-Commerce',
    defaultPos: { x: 0.38, y: 0.62 },
    defaultScale: 0.25,
    defaultAngle: 10,
    recommendedFinish: 'navy-ink',
  },
];

const FINISH_OPTIONS: {
  id: PrintFinish;
  label: string;
  desc: string;
  swatchClass: string;
}[] = [
  {
    id: 'navy-ink',
    label: 'Royal Navy Ink',
    desc: 'Matte fiber blend',
    swatchClass: 'bg-[#011C6B]',
  },
  {
    id: 'gold-foil',
    label: 'Metallic Foil',
    desc: 'Hot-stamped sheen',
    swatchClass: 'bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700',
  },
  {
    id: 'white-ink',
    label: 'Crisp White Ink',
    desc: 'High-opacity screen',
    swatchClass: 'bg-white border border-slate-300',
  },
  {
    id: 'original',
    label: 'Full CMYK Color',
    desc: 'True full-color logo',
    swatchClass: 'bg-gradient-to-br from-[#3CD4FB] via-[#0058D4] to-[#011C6B]',
  },
];

export default function LogoCustomizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedBoxId, setSelectedBoxId] = useState<string>('kraft-gable');
  const [customBoxUrl, setCustomBoxUrl] = useState<string | null>(null);

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [brandText, setBrandText] = useState('EXECUTIVE PACKS');
  const [logoPos, setLogoPos] = useState(PRESET_BOXES[0].defaultPos);
  const [logoScale, setLogoScale] = useState(PRESET_BOXES[0].defaultScale);
  const [logoRotation, setLogoRotation] = useState(PRESET_BOXES[0].defaultAngle);
  const [printFinish, setPrintFinish] = useState<PrintFinish>('navy-ink');
  const [isDragging, setIsDragging] = useState(false);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const activePreset = PRESET_BOXES.find((b) => b.id === selectedBoxId) || PRESET_BOXES[0];
  const currentBoxImage = customBoxUrl || activePreset.image;

  // Render clean high-resolution studio canvas (no dashed wireframe UI lines baked in)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';

    baseImg.onload = () => {
      const w = 1200;
      const h = 900;
      canvas.width = w;
      canvas.height = h;

      ctx.clearRect(0, 0, w, h);
      // Draw cover-fitted base box cleanly at 4:3
      const imgAspect = baseImg.width / baseImg.height;
      const targetAspect = w / h;
      let sx = 0, sy = 0, sw = baseImg.width, sh = baseImg.height;
      if (imgAspect > targetAspect) {
        sw = baseImg.height * targetAspect;
        sx = (baseImg.width - sw) / 2;
      } else {
        sh = baseImg.width / targetAspect;
        sy = (baseImg.height - sh) / 2;
      }
      ctx.drawImage(baseImg, sx, sy, sw, sh, 0, 0, w, h);

      const drawLogoLayer = (imgToDraw: HTMLImageElement | null) => {
        ctx.save();
        const posX = logoPos.x * w;
        const posY = logoPos.y * h;
        ctx.translate(posX, posY);
        ctx.rotate((logoRotation * Math.PI) / 180);

        const targetW = w * logoScale;

        if (imgToDraw) {
          const ratio = imgToDraw.height / imgToDraw.width;
          const targetH = targetW * ratio;

          if (printFinish === 'navy-ink') {
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = 0.9;
            ctx.drawImage(imgToDraw, -targetW / 2, -targetH / 2, targetW, targetH);
          } else if (printFinish === 'white-ink') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 0.96;
            ctx.filter = 'brightness(220%) contrast(110%) drop-shadow(0 2px 6px rgba(0,0,0,0.22))';
            ctx.drawImage(imgToDraw, -targetW / 2, -targetH / 2, targetW, targetH);
          } else if (printFinish === 'gold-foil') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.shadowColor = 'rgba(217, 119, 6, 0.45)';
            ctx.shadowBlur = 10;
            ctx.drawImage(imgToDraw, -targetW / 2, -targetH / 2, targetW, targetH);

            ctx.globalCompositeOperation = 'source-atop';
            const goldGrad = ctx.createLinearGradient(-targetW / 2, -targetH / 2, targetW / 2, targetH / 2);
            goldGrad.addColorStop(0, '#FDE68A');
            goldGrad.addColorStop(0.45, '#EAB308');
            goldGrad.addColorStop(1, '#B45309');
            ctx.fillStyle = goldGrad;
            ctx.fillRect(-targetW / 2, -targetH / 2, targetW, targetH);
          } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.drawImage(imgToDraw, -targetW / 2, -targetH / 2, targetW, targetH);
          }
        } else {
          // Clean vector typography stamp (no sloppy wireframe boxes!)
          const title = (brandText || 'YOUR BRAND').trim().toUpperCase();
          const fontSize = Math.max(22, Math.round(targetW * 0.145));
          const subSize = Math.max(10, Math.round(targetW * 0.052));

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          if (printFinish === 'navy-ink') {
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = 'rgba(1, 22, 84, 0.92)';
            ctx.strokeStyle = 'rgba(1, 22, 84, 0.75)';
          } else if (printFinish === 'gold-foil') {
            const goldGrad = ctx.createLinearGradient(-targetW / 2, -fontSize, targetW / 2, fontSize);
            goldGrad.addColorStop(0, '#FEF08A');
            goldGrad.addColorStop(0.5, '#F59E0B');
            goldGrad.addColorStop(1, '#D97706');
            ctx.fillStyle = goldGrad;
            ctx.strokeStyle = '#FDE047';
            ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
            ctx.shadowBlur = 8;
          } else if (printFinish === 'original') {
            ctx.fillStyle = '#0039A2';
            ctx.strokeStyle = '#3CD4FB';
          } else {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
            ctx.shadowBlur = 4;
          }

          // Subtle accent line above & below cleanly framed wordmark
          ctx.font = `800 ${fontSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
          ctx.fillText(title, 0, -subSize * 0.65);

          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-targetW * 0.34, subSize * 0.55);
          ctx.lineTo(targetW * 0.34, subSize * 0.55);
          ctx.stroke();

          ctx.font = `700 ${subSize}px "Plus Jakarta Sans", sans-serif`;
          ctx.fillText('FROM IMPACT TO INTACT', 0, subSize * 1.9);
        }

        ctx.restore();
      };

      if (logoUrl) {
        const logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        logoImg.onload = () => drawLogoLayer(logoImg);
        logoImg.src = logoUrl;
      } else {
        drawLogoLayer(null);
      }
    };

    baseImg.src = currentBoxImage;
  }, [currentBoxImage, logoUrl, brandText, logoPos, logoScale, logoRotation, printFinish]);

  const handleSelectBox = (box: PresetBox) => {
    setSelectedBoxId(box.id);
    setCustomBoxUrl(null);
    setLogoPos(box.defaultPos);
    setLogoScale(box.defaultScale);
    setLogoRotation(box.defaultAngle);
    setPrintFinish(box.recommendedFinish);
  };

  const handlePointerDown = (clientX: number, clientY: number) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartRef.current = { x: clientX, y: clientY };
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!isDraggingRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = (clientX - dragStartRef.current.x) / rect.width;
    const dy = (clientY - dragStartRef.current.y) / rect.height;
    dragStartRef.current = { x: clientX, y: clientY };

    setLogoPos((prev) => ({
      x: Math.max(0.12, Math.min(0.88, prev.x + dx)),
      y: Math.max(0.12, Math.min(0.88, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleBoxUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCustomBoxUrl(ev.target?.result as string);
        setSelectedBoxId('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setLogoUrl(ev.target?.result as string);
        setPrintFinish('original');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPlacement = () => {
    setLogoPos(activePreset.defaultPos);
    setLogoScale(activePreset.defaultScale);
    setLogoRotation(activePreset.defaultAngle);
  };

  const handleDownloadMockup = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `executive-packs-mockup-${selectedBoxId}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png', 1.0);
    link.click();
  };

  return (
    <section
      id="customizer-section"
      className="py-14 sm:py-24 bg-gradient-to-br from-[#020B2D] via-[#011654] to-[#000A45] text-white border-y border-[#1E3A8A]/60 relative overflow-hidden"
    >
      {/* Studio Ambient Lighting */}
      <div className="absolute -top-32 right-1/4 w-[560px] h-[340px] bg-[#0058D4]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-[440px] h-[280px] bg-[#3CD4FB]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3CD4FB]/15 border border-[#3CD4FB]/35 text-[#3CD4FB] text-[11px] font-black uppercase tracking-widest mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#3CD4FB]" />
              <span>Interactive Brand Mockup Studio</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
              Preview Your Brand on <span className="text-[#3CD4FB]">Clean Studio Packaging</span>
            </h2>
            <p className="text-xs sm:text-base text-slate-300 mt-2 font-medium leading-relaxed">
              Choose an unprinted box model or upload your own photo. Drop your logo, drag it directly onto the box face, test foil &amp; ink finishes, and download your high-res proof.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLogoUrl('/assets/executive-packs-logo.jpg');
              setPrintFinish('original');
            }}
            className="self-start lg:self-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#3CD4FB] hover:text-[#020B2D] text-white border border-white/20 text-xs font-bold flex items-center gap-2 transition whitespace-nowrap shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/executive-packs-logo.jpg"
              alt="EP Logo"
              className="w-5 h-5 rounded-md object-cover shrink-0"
            />
            <span>Preview Official EP Logo</span>
          </button>
        </div>

        {/* Full-Width 12-Col Dark Studio Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: Visual Controls */}
          <div className="lg:col-span-5 bg-[#041856]/80 backdrop-blur-md border border-[#1E3A8A]/80 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-2xl">
            <div className="space-y-5">
              {/* Step 1: Visual Box Selector Grid */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-200">
                    1. Select Unprinted Box Model
                  </span>
                  <label className="text-[11px] font-bold text-[#3CD4FB] hover:underline cursor-pointer flex items-center gap-1">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload Box</span>
                    <input type="file" accept="image/*" onChange={handleBoxUpload} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
                  {PRESET_BOXES.map((box) => {
                    const isActive = !customBoxUrl && selectedBoxId === box.id;
                    return (
                      <button
                        key={box.id}
                        type="button"
                        onClick={() => handleSelectBox(box)}
                        className={`flex items-center gap-2.5 p-2 rounded-2xl border text-left transition ${
                          isActive
                            ? 'bg-[#0039A2]/60 border-[#3CD4FB] shadow-md shadow-[#3CD4FB]/15'
                            : 'bg-[#011245]/70 border-[#1E3A8A]/70 hover:border-[#3CD4FB]/45 hover:bg-[#061D6B]'
                        }`}
                      >
                        <div className="w-11 h-9 rounded-xl overflow-hidden bg-[#EDEDED] shrink-0 border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={box.image} alt={box.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">{box.name}</div>
                          <div className="text-[9px] text-sky-200/80 font-medium truncate">{box.category}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Logo Upload or Brand Typography */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-200">
                    2. Your Brand Logo or Text
                  </span>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoUrl(null);
                        setPrintFinish(activePreset.recommendedFinish);
                      }}
                      className="text-[11px] font-bold text-rose-300 hover:text-rose-200 whitespace-nowrap shrink-0"
                    >
                      Clear Logo
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-[#3CD4FB]/45 hover:border-[#3CD4FB] bg-[#011245]/70 cursor-pointer transition whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5 text-[#3CD4FB] shrink-0" />
                    <span className="text-xs font-bold text-white whitespace-nowrap truncate">
                      {logoUrl ? 'Upload Different Logo (.PNG / .SVG)' : 'Upload Your Logo (.PNG / .JPG)'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                </div>

                {!logoUrl && (
                  <input
                    type="text"
                    value={brandText}
                    onChange={(e) => setBrandText(e.target.value)}
                    placeholder="Type brand name to preview live..."
                    className="mt-2 w-full px-3.5 py-2.5 rounded-xl bg-[#011245]/90 border border-[#1E3A8A] text-white placeholder-slate-400 font-bold text-xs focus:outline-none focus:border-[#3CD4FB]"
                  />
                )}
              </div>

              {/* Step 3: Finish Swatches */}
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-200 block mb-2">
                  3. Select Print Finish
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FINISH_OPTIONS.map((fin) => {
                    const active = printFinish === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setPrintFinish(fin.id)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left border transition ${
                          active
                            ? 'border-[#3CD4FB] bg-[#0039A2]/60 shadow-sm'
                            : 'border-[#1E3A8A]/70 bg-[#011245]/60 hover:border-white/30'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full shrink-0 shadow-inner ${fin.swatchClass}`} />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-bold text-white truncate">{fin.label}</span>
                          <span className="block text-[9px] text-sky-200/75 truncate">{fin.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Scale, Rotation & Center Reset */}
              <div className="p-3.5 rounded-2xl bg-[#011245]/75 border border-[#1E3A8A]/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200 whitespace-nowrap">
                    Fine Alignment
                  </span>
                  <button
                    type="button"
                    onClick={handleResetPlacement}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3CD4FB] hover:underline whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3 h-3 shrink-0" />
                    <span>Center on Box</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
                      <span className="flex items-center gap-1">
                        <ZoomIn className="w-3 h-3 text-[#3CD4FB]" /> Size
                      </span>
                      <span className="font-mono font-bold text-white">{Math.round(logoScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.12"
                      max="0.55"
                      step="0.01"
                      value={logoScale}
                      onChange={(e) => setLogoScale(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#3CD4FB]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
                      <span className="flex items-center gap-1">
                        <RotateCw className="w-3 h-3 text-[#3CD4FB]" /> Angle
                      </span>
                      <span className="font-mono font-bold text-white">{logoRotation}&deg;</span>
                    </div>
                    <input
                      type="range"
                      min="-35"
                      max="35"
                      step="1"
                      value={logoRotation}
                      onChange={(e) => setLogoRotation(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#3CD4FB]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Action CTA Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleDownloadMockup}
                className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 text-[#3CD4FB] shrink-0" />
                <span>Download Proof</span>
              </button>

              <a
                href="#quote-section"
                className="flex-1 py-3 px-4 rounded-xl bg-[#3CD4FB] hover:bg-[#6BE0FC] text-[#020B2D] font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#3CD4FB]/25 transition active:scale-95 whitespace-nowrap shrink-0"
              >
                <span>Order This Box</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Panel: Expansive Clean Studio Canvas */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-[#041856]/55 backdrop-blur-md border border-[#1E3A8A]/80 rounded-3xl p-4 sm:p-6 shadow-2xl">
            <div
              className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#EDEDED] border-2 transition cursor-grab active:cursor-grabbing select-none ${
                isDragging ? 'border-[#3CD4FB] shadow-[0_0_30px_rgba(60,212,251,0.28)]' : 'border-white/15'
              }`}
              onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
              onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={(e) => handlePointerDown(e.touches[0].clientX, e.touches[0].clientY)}
              onTouchMove={(e) => handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)}
              onTouchEnd={handlePointerUp}
            >
              <canvas ref={canvasRef} className="w-full h-full object-cover" />

              {/* Clean Floating Studio Pill Indicators (Not baked into exported PNG!) */}
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#011C6B]/85 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1.5 border border-white/15 shadow-sm pointer-events-none whitespace-nowrap">
                <Move className="w-3 h-3 text-[#3CD4FB] shrink-0" />
                <span>Drag anywhere on box to position</span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 absolute top-3 right-3 px-3 py-1 rounded-full bg-[#011C6B]/85 backdrop-blur-md text-sky-200 text-[10px] font-mono font-bold border border-white/15 pointer-events-none whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>1200 &times; 900 Clean Export</span>
              </div>
            </div>

            {/* Subtle Helper Bar Below Canvas */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-200/80 px-1">
              <span>
                Active Box: <strong className="text-white">{customBoxUrl ? 'Custom Upload' : activePreset.name}</strong>
              </span>
              <span className="font-mono text-[10px] text-[#3CD4FB]">
                Tip: Try &ldquo;Metallic Foil&rdquo; on Navy Magnetic Box or &ldquo;Royal Navy Ink&rdquo; on Kraft
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
