'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  DIELINE_CATEGORIES,
  BOARD_CALIPERS,
  DielineCategoryId,
  BoardCaliperId,
  buildDielineBlueprint,
  convertFromMm,
  convertToMm,
  clampMm,
} from '@/lib/dielineEngine';
import {
  Ruler,
  Download,
  FileCode2,
  Eye,
  Box,
  Layers,
  MessageCircle,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Check,
  Smartphone,
  FileText,
  AlertTriangle,
  Info,
  Printer,
} from 'lucide-react';

interface DielineStudioProps {
  initialCategory?: DielineCategoryId;
  initialL?: number;
  initialW?: number;
  initialH?: number;
  compact?: boolean;
  onApplyDimensions?: (formattedDims: string, categoryId: DielineCategoryId) => void;
  mode?: 'public' | 'admin';
  enableBatchOrderBar?: boolean;
  onToast?: (msg: string) => void;
}

const FINISH_META: Record<'kraft' | 'black' | 'white' | 'goldfoil', string> = {
  kraft: 'Plain Kraft',
  black: 'Navy / Matte Black',
  white: 'Clean White CMYK',
  goldfoil: 'Luxury Gold Foil',
};

export default function DielineStudio({
  initialCategory = 'bakery-boxes',
  initialL,
  initialW,
  initialH,
  compact = false,
  onApplyDimensions,
  mode = 'public',
  enableBatchOrderBar = false,
  onToast,
}: DielineStudioProps) {
  const [categoryId, setCategoryId] = useState<DielineCategoryId>(initialCategory);
  const initialCatMeta = DIELINE_CATEGORIES.find((c) => c.id === initialCategory) || DIELINE_CATEGORIES[0];
  const defaultPreset = initialCatMeta.presets[0];

  const [lengthMm, setLengthMm] = useState<number>(initialL || defaultPreset.l);
  const [widthMm, setWidthMm] = useState<number>(initialW || defaultPreset.w);
  const [heightMm, setHeightMm] = useState<number>(initialH || defaultPreset.h);
  const [selectedPresetName, setSelectedPresetName] = useState<string>(defaultPreset.name);
  const [caliperId, setCaliperId] = useState<BoardCaliperId>(initialCatMeta.recommendedCaliper);
  const [unit, setUnit] = useState<'mm' | 'cm' | 'inches'>('mm');

  // Layer toggles & view state
  const [activeView, setActiveView] = useState<'2d' | '3d'>('2d');
  const [showBleed, setShowBleed] = useState<boolean>(true);
  const [showCreases, setShowCreases] = useState<boolean>(true);
  const [showDims, setShowDims] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [yawDeg, setYawDeg] = useState<number>(-32);
  const [pitchDeg, setPitchDeg] = useState<number>(22);
  const [copiedSpecs, setCopiedSpecs] = useState<boolean>(false);
  const [batchQty, setBatchQty] = useState<number>(1000);
  const [batchFinish, setBatchFinish] = useState<'kraft' | 'black' | 'white' | 'goldfoil'>('white');

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Sync category change when parent passes new initialCategory in compact mode
  useEffect(() => {
    setCategoryId(initialCategory);
  }, [initialCategory]);

  // Sync incoming dimensions from Order page if preset changed externally
  useEffect(() => {
    if (initialL && initialW && initialH) {
      setLengthMm(clampMm(initialL, 35, 700));
      setWidthMm(clampMm(initialW, 20, 500));
      setHeightMm(clampMm(initialH, 30, 700));
    }
  }, [initialL, initialW, initialH]);

  const activeCategory = useMemo(
    () => DIELINE_CATEGORIES.find((c) => c.id === categoryId) || DIELINE_CATEGORIES[0],
    [categoryId]
  );

  const activePreset = useMemo(
    () =>
      activeCategory.presets.find((p) => p.name === selectedPresetName) ||
      activeCategory.presets[0],
    [activeCategory, selectedPresetName]
  );

  const handleSelectCategory = (newCat: DielineCategoryId) => {
    const meta = DIELINE_CATEGORIES.find((c) => c.id === newCat) || DIELINE_CATEGORIES[0];
    const preset = meta.presets[0];
    setCategoryId(newCat);
    setSelectedPresetName(preset.name);
    setLengthMm(preset.l);
    setWidthMm(preset.w);
    setHeightMm(preset.h);
    setCaliperId(meta.recommendedCaliper);
    setZoom(1);
  };

  const handleSelectPreset = (name: string) => {
    const p = activeCategory.presets.find((x) => x.name === name);
    if (!p) return;
    setSelectedPresetName(p.name);
    setLengthMm(p.l);
    setWidthMm(p.w);
    setHeightMm(p.h);
  };

  const blueprint = useMemo(
    () =>
      buildDielineBlueprint({
        categoryId,
        l: lengthMm,
        w: widthMm,
        h: heightMm,
        caliperId,
      }),
    [categoryId, lengthMm, widthMm, heightMm, caliperId]
  );

  // Compute SVG viewBox and responsive unitScale so strokes & fonts always stay readable
  const maxSpan = Math.max(blueprint.sheetWidthMm, blueprint.sheetHeightMm, 260);
  const unitScale = maxSpan / 760;
  const marginTop = 76 * unitScale;
  const marginRight = 104 * unitScale;
  const marginBottom = 56 * unitScale;
  const marginLeft = 46 * unitScale;

  const vbX = -marginLeft;
  const vbY = -marginTop;
  const vbW = blueprint.sheetWidthMm + marginLeft + marginRight;
  const vbH = blueprint.sheetHeightMm + marginTop + marginBottom;

  const formattedDimString = `${blueprint.l}mm × ${blueprint.w}mm × ${blueprint.h}mm`;

  // Vector SVG Export
  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    let svgText = serializer.serializeToString(svgRef.current);
    if (!svgText.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgText = svgText.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ExecutivePacks-${categoryId}-${blueprint.l}x${blueprint.w}x${blueprint.h}mm.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Vector CAD SVG downloaded');
  };

  // High-Resolution PNG Blueprint Export (for easy WhatsApp preview sharing!)
  const handleDownloadPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    let svgText = serializer.serializeToString(svgRef.current);
    if (!svgText.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgText = svgText.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clean drafting paper background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top Engineering Banner
      ctx.fillStyle = '#011C6B';
      ctx.fillRect(0, 0, canvas.width, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText(`EXECUTIVE PACKS · PARAMETRIC CAD DIELINE (${blueprint.categoryLabel.toUpperCase()})`, 44, 48);
      ctx.fillStyle = '#93C5FD';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(
        `${blueprint.structureName}  |  Box: ${blueprint.l}×${blueprint.w}×${blueprint.h}mm  |  Flat Sheet: ${blueprint.sheetWidthMm}×${blueprint.sheetHeightMm}mm`,
        44,
        78
      );

      // Fit SVG diagram nicely in main canvas body
      const padX = 40;
      const topY = 120;
      const availW = canvas.width - padX * 2;
      const availH = canvas.height - topY - 84;
      const aspect = vbW / vbH;
      let drawW = availW;
      let drawH = availW / aspect;
      if (drawH > availH) {
        drawH = availH;
        drawW = availH * aspect;
      }
      const dx = (canvas.width - drawW) / 2;
      const dy = topY + (availH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Bottom CAD Legend Strip
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, canvas.height - 64, canvas.width, 64);
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 64);
      ctx.lineTo(canvas.width, canvas.height - 64);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(
        `CUT: RED SOLID   |   CREASE/FOLD: BLUE DASHED   |   BLEED: GREEN DOTTED   |   TOLERANCE: ${blueprint.caliper.thicknessMm}mm`,
        44,
        canvas.height - 26
      );

      ctx.fillStyle = '#64748B';
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText('Reference CAD Blueprint · Executive Packs (Est. 1984) · WhatsApp: +92 337 3714845', 970, canvas.height - 26);

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `CAD-DieLine-${categoryId}-${blueprint.l}x${blueprint.w}x${blueprint.h}mm.png`;
      a.click();
      URL.revokeObjectURL(url);
      onToast?.('CAD Blueprint PNG downloaded — ready to share on WhatsApp!');
    };
    img.src = url;
  };

  const handleCopySpecSummary = () => {
    const summaryText = [
      `Executive Packs — CAD DieLine Specification`,
      `Category: ${blueprint.categoryLabel} (${blueprint.structureName})`,
      `Inner Size: ${blueprint.l} × ${blueprint.w} × ${blueprint.h} mm (${(blueprint.l / 25.4).toFixed(2)}" × ${(blueprint.w / 25.4).toFixed(2)}" × ${(blueprint.h / 25.4).toFixed(2)}")`,
      `Flat Die Sheet: ${blueprint.sheetWidthMm} × ${blueprint.sheetHeightMm} mm`,
      `Material: ${blueprint.caliper.label}`,
    ].join('\n');
    navigator.clipboard.writeText(summaryText);
    setCopiedSpecs(true);
    onToast?.('CAD mm dimensions copied to clipboard');
    setTimeout(() => setCopiedSpecs(false), 2200);
  };

  const whatsAppShareUrl = `https://wa.me/923373714845?text=${encodeURIComponent(
    [
      `Assalam-o-Alaikum Executive Packs!`,
      `CAD DieLine Dimensional Drawing Details:`,
      `- Category: ${blueprint.categoryLabel}`,
      `- Style: ${blueprint.structureName} (${activePreset.name})`,
      `- Box Inner Size: ${blueprint.l} × ${blueprint.w} × ${blueprint.h} mm`,
      `- Inches Approx: ${(blueprint.l / 25.4).toFixed(2)}" × ${(blueprint.w / 25.4).toFixed(2)}" × ${(blueprint.h / 25.4).toFixed(2)}"`,
      `- Flat Die Sheet Size: ${blueprint.sheetWidthMm} × ${blueprint.sheetHeightMm} mm`,
      `- Board Caliper: ${blueprint.caliper.label}`,
      enableBatchOrderBar ? `- Batch Quantity: ${batchQty.toLocaleString()} pcs` : null,
      enableBatchOrderBar ? `- Surface Finish: ${FINISH_META[batchFinish]}` : null,
      `Please confirm production & share print-ready proof!`,
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  // 3D proportional display sizing in pixels (max bounding box 170px)
  const maxBoxDim = Math.max(blueprint.l, blueprint.w, blueprint.h, 80);
  const pxScale = (compact ? 125 : 165) / maxBoxDim;
  const boxPxL = Math.max(36, Math.round(blueprint.l * pxScale));
  const boxPxW = Math.max(24, Math.round(blueprint.w * pxScale));
  const boxPxH = Math.max(30, Math.round(blueprint.h * pxScale));

  return (
    <div className={`space-y-5 ${compact ? '' : 'w-full'}`}>
      {/* Category Selector Pills (All 6 Studio Originals Categories) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#0058D4]" />
            <span className="text-xs font-extrabold text-[#041238] uppercase tracking-wider">
              Select Box Category (6 Structural Architectures)
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE]">
            {blueprint.ecmaCode}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {DIELINE_CATEGORIES.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#011C6B] border-[#011C6B] text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-[#EFF6FF] border-slate-200 hover:border-[#BFDBFE] text-[#041238]'
                }`}
              >
                <span className="block text-xs font-bold leading-tight truncate">
                  {cat.label}
                </span>
                <span
                  className={`block text-[10px] mt-0.5 truncate ${
                    active ? 'text-sky-200' : 'text-slate-500'
                  }`}
                >
                  {cat.presets.length} presets
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace: Controls (Left) + CAD Viewport (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT CONTROL SIDEBAR */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Standard Presets & Exact Millimeter Inputs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                Standard Factory Size Preset
              </label>
              <select
                value={activePreset.name}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#041238] focus:outline-none focus:border-[#0058D4]"
              >
                {activeCategory.presets.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} ({p.l}×{p.w}×{p.h}mm)
                  </option>
                ))}
              </select>
            </div>

            {/* Unit Switcher */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Dimensions (L × W × H)
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                {(['mm', 'cm', 'inches'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition cursor-pointer ${
                      unit === u
                        ? 'bg-[#011C6B] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#041238]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* L, W, H Sliders + Inputs */}
            <div className="space-y-3">
              {[
                {
                  label: 'Length (L)',
                  valMm: lengthMm,
                  minMm: 35,
                  maxMm: 500,
                  onChangeMm: (v: number) => setLengthMm(clampMm(v, 35, 700)),
                },
                {
                  label: categoryId === 'carry-bags' ? 'Gusset Width (W)' : 'Width / Depth (W)',
                  valMm: widthMm,
                  minMm: 20,
                  maxMm: 360,
                  onChangeMm: (v: number) => setWidthMm(clampMm(v, 20, 500)),
                },
                {
                  label: 'Height (H)',
                  valMm: heightMm,
                  minMm: 30,
                  maxMm: 500,
                  onChangeMm: (v: number) => setHeightMm(clampMm(v, 30, 700)),
                },
              ].map((dim) => (
                <div key={dim.label} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#041238]">{dim.label}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step={unit === 'mm' ? 1 : 0.1}
                        value={convertFromMm(dim.valMm, unit)}
                        onChange={(e) => {
                          const raw = parseFloat(e.target.value);
                          if (Number.isFinite(raw)) {
                            dim.onChangeMm(convertToMm(raw, unit));
                          }
                        }}
                        className="w-20 px-2 py-1 rounded-lg bg-white border border-slate-300 text-right font-mono text-xs font-extrabold text-[#011C6B] focus:outline-none focus:border-[#0058D4]"
                      />
                      <span className="text-[10px] font-mono text-slate-500 w-9">{unit}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={dim.minMm}
                      max={dim.maxMm}
                      value={Math.min(dim.maxMm, Math.max(dim.minMm, dim.valMm))}
                      onChange={(e) => dim.onChangeMm(Number(e.target.value))}
                      className="w-full accent-[#0058D4] h-1.5 cursor-pointer"
                    />
                    <span className="text-[10px] font-mono font-bold text-[#0058D4] shrink-0 w-14 text-right">
                      {dim.valMm} mm
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Material Caliper */}
            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                Material &amp; Board Thickness
              </label>
              <select
                value={caliperId}
                onChange={(e) => setCaliperId(e.target.value as BoardCaliperId)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#041238] focus:outline-none focus:border-[#0058D4]"
              >
                {BOARD_CALIPERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {enableBatchOrderBar && (
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      Order Quantity
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#011C6B]">
                      {batchQty.toLocaleString()} pcs
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 mb-2">
                    {[250, 500, 1000, 2500].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setBatchQty(q)}
                        className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition cursor-pointer ${
                          batchQty === q
                            ? 'bg-[#011C6B] text-white border-[#011C6B]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-[#EFF6FF]'
                        }`}
                      >
                        {q.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={10000}
                    step={25}
                    value={batchQty}
                    onChange={(e) => setBatchQty(Number(e.target.value))}
                    className="w-full accent-[#011C6B] h-1.5 cursor-pointer"
                  />
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                    Print &amp; Surface Finish
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['kraft', 'white', 'black', 'goldfoil'] as const).map((fid) => (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => setBatchFinish(fid)}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border text-left truncate transition cursor-pointer ${
                          batchFinish === fid
                            ? 'bg-[#EFF6FF] text-[#011C6B] border-[#0058D4]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {FINISH_META[fid]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Calculated CAD Metrics Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[11px] font-extrabold text-[#041238] uppercase tracking-wider">
                CAD Sheet Calculations
              </span>
              <button
                type="button"
                onClick={handleCopySpecSummary}
                className="text-[10px] font-bold text-[#0058D4] hover:underline flex items-center gap-1 cursor-pointer"
              >
                {copiedSpecs ? <Check className="w-3 h-3 text-emerald-600" /> : null}
                <span>{copiedSpecs ? 'Copied!' : 'Copy mm Specs'}</span>
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              {blueprint.specsSummary.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 py-0.5">
                  <span className="text-slate-500 text-[11px]">{row.label}</span>
                  <span className="font-mono font-bold text-[#041238] text-[11px] text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {blueprint.splitSheetWarning && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{blueprint.splitSheetWarning}</span>
              </div>
            )}

            {/* Engineering Action Buttons */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {onApplyDimensions ? (
                <button
                  type="button"
                  onClick={() => onApplyDimensions(formattedDimString, categoryId)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Use This Size ({formattedDimString})</span>
                </button>
              ) : (
                mode === 'public' && (
                  <Link
                    href={`/order?productId=${encodeURIComponent(activePreset.productId)}&dims=${encodeURIComponent(formattedDimString)}${
                      enableBatchOrderBar ? `&qty=${batchQty}&finish=${batchFinish}` : ''
                    }`}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
                  >
                    <span>Order Box With This Size</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#3CD4FB]" />
                  </Link>
                )
              )}

              <a
                href={whatsAppShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Share CAD Specs on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT CAD BLUEPRINT & 3D VIEWPORT */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Blueprint Toolbar */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('2d')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    activeView === '2d'
                      ? 'bg-[#011C6B] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:text-[#041238]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>2D CAD DieLine (mm)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('3d')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    activeView === '3d'
                      ? 'bg-[#011C6B] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:text-[#041238]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D &amp; Real-Size Guide</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeView === '2d' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#011C6B] cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-mono font-bold text-slate-600 w-10 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.9, +(z + 0.15).toFixed(2)))}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#011C6B] cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#011C6B] cursor-pointer"
                      title="Reset View"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0058D4] border border-[#BFDBFE] text-[11px] font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG Blueprint</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>SVG</span>
                </button>
              </div>
            </div>

            {activeView === '2d' ? (
              <>
                {/* Layer Toggles + Legend Bar */}
                <div className="px-4 py-2 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-3 font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-4 h-0.5 bg-[#DC2626] inline-block"></span>
                      Cut Line
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-4 h-0.5 border-t-2 border-dashed border-[#0284C7] inline-block"></span>
                      Fold / Crease
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-4 h-0.5 border-t-2 border-dotted border-[#059669] inline-block"></span>
                      Bleed / Wrap
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px]">
                    {[
                      { label: 'Creases', active: showCreases, toggle: () => setShowCreases((v) => !v) },
                      { label: 'Bleed', active: showBleed, toggle: () => setShowBleed((v) => !v) },
                      { label: 'mm Dims', active: showDims, toggle: () => setShowDims((v) => !v) },
                      { label: 'Labels', active: showLabels, toggle: () => setShowLabels((v) => !v) },
                    ].map((layer) => (
                      <button
                        key={layer.label}
                        type="button"
                        onClick={layer.toggle}
                        className={`px-2 py-0.5 rounded border font-bold cursor-pointer transition ${
                          layer.active
                            ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#0058D4]'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        {layer.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CAD Drafting Canvas */}
                <div
                  className="relative overflow-auto bg-[#FDFEFF] p-3 sm:p-5 flex items-center justify-center"
                  style={{
                    minHeight: compact ? '340px' : '470px',
                    backgroundImage:
                      'linear-gradient(to right, rgba(2,132,199,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,132,199,0.06) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                >
                  <svg
                    ref={svgRef}
                    viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-auto max-h-[540px] select-none transition-transform duration-150"
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: 'center center',
                    }}
                  >
                    {/* Pure SVG Definitions for Arrowheads & Hatch */}
                    <defs>
                      <marker
                        id="dimArrowEnd"
                        viewBox="0 0 10 10"
                        refX="9"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0F172A" />
                      </marker>
                      <marker
                        id="dimArrowStart"
                        viewBox="0 0 10 10"
                        refX="1"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto"
                      >
                        <path d="M 10 1.5 L 0 5 L 10 8.5 z" fill="#0F172A" />
                      </marker>
                    </defs>

                    {/* 1. Bleed / Paper Wrap Turn-In Margin */}
                    {showBleed &&
                      blueprint.bleedPaths.map((d, i) => (
                        <path
                          key={`bleed-${i}`}
                          d={d}
                          fill="rgba(239, 246, 255, 0.35)"
                          stroke="#059669"
                          strokeWidth={1.1 * unitScale}
                          strokeDasharray={`${4 * unitScale} ${3.5 * unitScale}`}
                        />
                      ))}

                    {/* 2. Solid Box Blank Base Fill & Red CAD Cut Lines */}
                    {blueprint.outerCutPaths.map((d, i) => (
                      <path
                        key={`cut-${i}`}
                        d={d}
                        fill="rgba(255, 255, 255, 0.92)"
                        stroke="#DC2626"
                        strokeWidth={1.8 * unitScale}
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* 3. Fold / Crease Lines */}
                    {showCreases &&
                      blueprint.creaseLines.map((ln, i) => (
                        <line
                          key={`crease-${i}`}
                          x1={ln.x1}
                          y1={ln.y1}
                          x2={ln.x2}
                          y2={ln.y2}
                          stroke={ln.kind === 'miter' ? '#059669' : '#0284C7'}
                          strokeWidth={(ln.kind === 'perforation' ? 1.0 : 1.35) * unitScale}
                          strokeDasharray={
                            ln.kind === 'perforation'
                              ? `${3 * unitScale} ${4 * unitScale}`
                              : `${7 * unitScale} ${4 * unitScale}`
                          }
                        />
                      ))}

                    {/* 4. Special Cutouts (PET Windows, Euro Peg Slots, Handle Holes, Lot/EXP Zones) */}
                    {blueprint.specialCutouts.map((cut, i) => (
                      <g key={`spec-${i}`}>
                        <path
                          d={cut.d}
                          fill={
                            cut.variant === 'hole'
                              ? '#E2E8F0'
                              : cut.variant === 'zone'
                              ? 'rgba(16, 185, 129, 0.08)'
                              : 'rgba(2, 132, 199, 0.07)'
                          }
                          stroke={cut.variant === 'zone' ? '#059669' : '#DC2626'}
                          strokeWidth={1.4 * unitScale}
                          strokeDasharray={
                            cut.variant === 'zone'
                              ? `${4 * unitScale} ${3 * unitScale}`
                              : undefined
                          }
                        />
                        {showLabels && cut.label && cut.labelX !== undefined && cut.labelY !== undefined && (
                          <text
                            x={cut.labelX}
                            y={cut.labelY}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={cut.variant === 'zone' ? '#047857' : '#B91C1C'}
                            fontSize={8.5 * unitScale}
                            fontWeight="700"
                            fontFamily="ui-monospace, Consolas, monospace"
                          >
                            {cut.label}
                          </text>
                        )}
                      </g>
                    ))}

                    {/* 5. Panel Names & Dimensions Labels */}
                    {showLabels &&
                      blueprint.panelLabels.map((lbl, i) => (
                        <g
                          key={`lbl-${i}`}
                          transform={
                            lbl.rotate
                              ? `translate(${lbl.x}, ${lbl.y}) rotate(${lbl.rotate})`
                              : `translate(${lbl.x}, ${lbl.y})`
                          }
                        >
                          <text
                            x={0}
                            y={lbl.subtitle ? -4 * unitScale : 0}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="#0F172A"
                            fontSize={9.5 * unitScale}
                            fontWeight="800"
                            fontFamily="system-ui, -apple-system, sans-serif"
                          >
                            {lbl.title}
                          </text>
                          {lbl.subtitle && (
                            <text
                              x={0}
                              y={8 * unitScale}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill="#0058D4"
                              fontSize={8.5 * unitScale}
                              fontWeight="700"
                              fontFamily="ui-monospace, Consolas, monospace"
                            >
                              {lbl.subtitle}
                            </text>
                          )}
                        </g>
                      ))}

                    {/* 6. Engineering Dimension Extension & Arrow Callout Lines */}
                    {showDims &&
                      blueprint.dimensionLines.map((dim, i) => {
                        const offset = (dim.level === 2 ? 48 : 22) * unitScale;
                        const textPad = 6 * unitScale;
                        if (dim.side === 'top') {
                          const lineY = Math.min(dim.y1, dim.y2) - offset;
                          const mx = (dim.x1 + dim.x2) / 2;
                          return (
                            <g key={`dim-${i}`}>
                              <line x1={dim.x1} y1={dim.y1} x2={dim.x1} y2={lineY - 4 * unitScale} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                              <line x1={dim.x2} y1={dim.y2} x2={dim.x2} y2={lineY - 4 * unitScale} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                              <line
                                x1={dim.x1}
                                y1={lineY}
                                x2={dim.x2}
                                y2={lineY}
                                stroke="#0F172A"
                                strokeWidth={1.0 * unitScale}
                                markerStart="url(#dimArrowStart)"
                                markerEnd="url(#dimArrowEnd)"
                              />
                              <text
                                x={mx}
                                y={lineY - textPad}
                                textAnchor="middle"
                                fill={dim.level === 2 ? '#011C6B' : '#0F172A'}
                                fontSize={(dim.level === 2 ? 11 : 9.5) * unitScale}
                                fontWeight="800"
                                fontFamily="ui-monospace, Consolas, monospace"
                              >
                                {dim.text}
                              </text>
                            </g>
                          );
                        }
                        if (dim.side === 'bottom') {
                          const lineY = Math.max(dim.y1, dim.y2) + offset;
                          const mx = (dim.x1 + dim.x2) / 2;
                          return (
                            <g key={`dim-${i}`}>
                              <line x1={dim.x1} y1={dim.y1} x2={dim.x1} y2={lineY + 4 * unitScale} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                              <line x1={dim.x2} y1={dim.y2} x2={dim.x2} y2={lineY + 4 * unitScale} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                              <line
                                x1={dim.x1}
                                y1={lineY}
                                x2={dim.x2}
                                y2={lineY}
                                stroke="#0F172A"
                                strokeWidth={1.0 * unitScale}
                                markerStart="url(#dimArrowStart)"
                                markerEnd="url(#dimArrowEnd)"
                              />
                              <text
                                x={mx}
                                y={lineY + 13 * unitScale}
                                textAnchor="middle"
                                fill="#011C6B"
                                fontSize={10 * unitScale}
                                fontWeight="800"
                                fontFamily="ui-monospace, Consolas, monospace"
                              >
                                {dim.text}
                              </text>
                            </g>
                          );
                        }
                        // Right side vertical dimension line
                        const lineX = Math.max(dim.x1, dim.x2) + offset;
                        const my = (dim.y1 + dim.y2) / 2;
                        return (
                          <g key={`dim-${i}`}>
                            <line x1={dim.x1} y1={dim.y1} x2={lineX + 4 * unitScale} y2={dim.y1} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                            <line x1={dim.x2} y1={dim.y2} x2={lineX + 4 * unitScale} y2={dim.y2} stroke="#94A3B8" strokeWidth={0.8 * unitScale} />
                            <line
                              x1={lineX}
                              y1={dim.y1}
                              x2={lineX}
                              y2={dim.y2}
                              stroke="#0F172A"
                              strokeWidth={1.0 * unitScale}
                              markerStart="url(#dimArrowStart)"
                              markerEnd="url(#dimArrowEnd)"
                            />
                            <g transform={`translate(${lineX + 12 * unitScale}, ${my}) rotate(-90)`}>
                              <text
                                x={0}
                                y={0}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill={dim.level === 2 ? '#011C6B' : '#0F172A'}
                                fontSize={(dim.level === 2 ? 10.5 : 9.5) * unitScale}
                                fontWeight="800"
                                fontFamily="ui-monospace, Consolas, monospace"
                              >
                                {dim.text}
                              </text>
                            </g>
                          </g>
                        );
                      })}
                  </svg>
                </div>
              </>
            ) : (
              /* VIEW 3D: FOLDED PROPORTION MODEL + REAL-LIFE SIZE COMPARISON */
              <div className="p-5 sm:p-7 space-y-6 bg-[#FDFEFF]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Interactive CSS 3D Isometric Proportion Model */}
                  <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-50 border border-slate-200 min-h-[280px] space-y-5">
                    <div
                      className="relative flex items-center justify-center"
                      style={{ width: '220px', height: '210px', perspective: '900px' }}
                    >
                      <div
                        className="relative transition-transform duration-150"
                        style={{
                          width: `${boxPxL}px`,
                          height: `${boxPxH}px`,
                          transformStyle: 'preserve-3d',
                          transform: `rotateX(${-pitchDeg}deg) rotateY(${yawDeg}deg)`,
                        }}
                      >
                        {/* Front Face (L x H) */}
                        <div
                          className="absolute inset-0 bg-gradient-to-br from-white to-slate-100 border-2 border-[#011C6B] flex flex-col items-center justify-center text-center shadow-inner"
                          style={{ transform: `translateZ(${boxPxW / 2}px)` }}
                        >
                          {categoryId === 'bakery-boxes' && (
                            <div className="w-3/4 h-2/5 rounded-md bg-sky-100/70 border border-dashed border-[#0284C7] mb-1 flex items-center justify-center text-[8px] font-mono font-bold text-[#0058D4]">
                              WINDOW
                            </div>
                          )}
                          {categoryId === 'hanger-boxes' && (
                            <div className="w-10 h-2.5 rounded-full bg-slate-200 border border-[#011C6B] mb-1.5" />
                          )}
                          <span className="text-[9px] font-mono font-black text-[#011C6B] px-1">
                            L {blueprint.l}mm
                          </span>
                          <span className="text-[9px] font-mono font-bold text-[#0058D4] px-1">
                            H {blueprint.h}mm
                          </span>
                        </div>

                        {/* Back Face */}
                        <div
                          className="absolute inset-0 bg-slate-200 border border-[#011C6B]/60"
                          style={{ transform: `rotateY(180deg) translateZ(${boxPxW / 2}px)` }}
                        />

                        {/* Right Side Face (W x H) */}
                        <div
                          className="absolute top-0 bottom-0 bg-gradient-to-b from-[#DBEAFE] to-[#BFDBFE] border-2 border-[#011C6B] flex items-center justify-center"
                          style={{
                            width: `${boxPxW}px`,
                            left: `${(boxPxL - boxPxW) / 2}px`,
                            transform: `rotateY(90deg) translateZ(${boxPxL / 2}px)`,
                          }}
                        >
                          <span className="text-[8px] font-mono font-bold text-[#011C6B] whitespace-nowrap">
                            W {blueprint.w}mm
                          </span>
                        </div>

                        {/* Left Side Face */}
                        <div
                          className="absolute top-0 bottom-0 bg-[#EFF6FF] border border-[#011C6B]/60"
                          style={{
                            width: `${boxPxW}px`,
                            left: `${(boxPxL - boxPxW) / 2}px`,
                            transform: `rotateY(-90deg) translateZ(${boxPxL / 2}px)`,
                          }}
                        />

                        {/* Top Face (L x W) */}
                        <div
                          className={`absolute left-0 right-0 border-2 border-[#011C6B] flex items-center justify-center ${
                            categoryId === 'rigid-boxes'
                              ? 'bg-[#011C6B] text-white'
                              : categoryId === 'carry-bags'
                              ? 'bg-slate-200/70'
                              : 'bg-[#EFF6FF] text-[#011C6B]'
                          }`}
                          style={{
                            height: `${boxPxW}px`,
                            top: `${(boxPxH - boxPxW) / 2}px`,
                            transform: `rotateX(90deg) translateZ(${boxPxH / 2}px)`,
                          }}
                        >
                          <span className="text-[8px] font-mono font-bold">
                            {blueprint.l}×{blueprint.w}
                          </span>
                        </div>

                        {/* Bottom Face */}
                        <div
                          className="absolute left-0 right-0 bg-slate-300 border border-[#011C6B]/60"
                          style={{
                            height: `${boxPxW}px`,
                            top: `${(boxPxH - boxPxW) / 2}px`,
                            transform: `rotateX(-90deg) translateZ(${boxPxH / 2}px)`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Rotation Slider Controls */}
                    <div className="w-full max-w-[230px] space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
                        <span>Rotate Angle: {yawDeg}°</span>
                        <button
                          type="button"
                          onClick={() => {
                            setYawDeg(-32);
                            setPitchDeg(22);
                          }}
                          className="text-[#0058D4] font-bold hover:underline cursor-pointer"
                        >
                          Reset 3D
                        </button>
                      </div>
                      <input
                        type="range"
                        min={-75}
                        max={75}
                        value={yawDeg}
                        onChange={(e) => setYawDeg(Number(e.target.value))}
                        className="w-full accent-[#0058D4] h-1.5 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Real-World Size Comparison Visual (To help clients feel exact mm scale!) */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-[#041238] uppercase tracking-wider">
                        Real-World Scale Comparison (Exact Proportion)
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Aap ke box ({blueprint.l} × {blueprint.w} × {blueprint.h} mm) ka size aam cheezon ke muqable mein:
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      {[
                        {
                          name: 'Your Custom Box Height',
                          dimLabel: `${blueprint.h} mm`,
                          mm: blueprint.h,
                          color: 'bg-[#011C6B]',
                        },
                        {
                          name: 'Your Custom Box Length',
                          dimLabel: `${blueprint.l} mm`,
                          mm: blueprint.l,
                          color: 'bg-[#0058D4]',
                        },
                        {
                          name: 'Smartphone Height (~160mm)',
                          dimLabel: '160 mm',
                          mm: 160,
                          color: 'bg-emerald-600',
                        },
                        {
                          name: 'A4 Sheet Height (297mm)',
                          dimLabel: '297 mm',
                          mm: 297,
                          color: 'bg-slate-400',
                        },
                        {
                          name: '330ml Soda Can Height (115mm)',
                          dimLabel: '115 mm',
                          mm: 115,
                          color: 'bg-amber-500',
                        },
                      ].map((bar) => {
                        const pct = Math.min(100, Math.round((bar.mm / Math.max(blueprint.l, blueprint.h, 300)) * 100));
                        return (
                          <div key={bar.name} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-slate-700">{bar.name}</span>
                              <span className="font-mono font-bold text-[#041238]">{bar.dimLabel}</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] text-[#011C6B] flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#0058D4] shrink-0 mt-0.5" />
                      <span>
                        Footprint area: <strong>{blueprint.l} × {blueprint.w} mm</strong> ({(blueprint.l / 25.4).toFixed(1)}&quot; × {(blueprint.w / 25.4).toFixed(1)}&quot;) • Height: <strong>{blueprint.h} mm</strong> ({(blueprint.h / 25.4).toFixed(1)}&quot;).
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CAD Engineering Notes Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600">
              <div className="space-y-0.5">
                <p className="font-bold text-[#041238]">{blueprint.structureName}</p>
                <p className="text-[10px] text-slate-500">{blueprint.engineeringNotes[0]}</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                Reference Parametric CAD · Press Die Verified by EP Engineering
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
