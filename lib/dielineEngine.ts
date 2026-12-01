export type DielineCategoryId =
  | 'bakery-boxes'
  | 'carry-bags'
  | 'electronics-boxes'
  | 'hanger-boxes'
  | 'medicine-boxes'
  | 'rigid-boxes';

export type BoardCaliperId = '300gsm' | '350gsm' | '400gsm' | 'eflute' | 'rigid2mm';

export interface DielinePreset {
  name: string;
  productId: string;
  l: number;
  w: number;
  h: number;
  note?: string;
}

export interface DielineCategoryMeta {
  id: DielineCategoryId;
  label: string;
  shortLabel: string;
  structureName: string;
  ecmaCode: string;
  description: string;
  recommendedCaliper: BoardCaliperId;
  presets: DielinePreset[];
  engineeringNotes: string[];
}

export interface BoardCaliperMeta {
  id: BoardCaliperId;
  label: string;
  thicknessMm: number;
  description: string;
}

export interface CreaseLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind?: 'crease' | 'perforation' | 'miter';
}

export interface DimensionCallout {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  text: string;
  side: 'top' | 'bottom' | 'left' | 'right';
  level: 1 | 2;
}

export interface PanelLabel {
  x: number;
  y: number;
  title: string;
  subtitle?: string;
  rotate?: number;
}

export interface SpecialCutout {
  d: string;
  label?: string;
  labelX?: number;
  labelY?: number;
  variant: 'cutout' | 'zone' | 'hole';
}

export interface DielineBlueprint {
  categoryId: DielineCategoryId;
  categoryLabel: string;
  structureName: string;
  ecmaCode: string;
  l: number;
  w: number;
  h: number;
  caliper: BoardCaliperMeta;
  sheetWidthMm: number;
  sheetHeightMm: number;
  bleedWidthMm: number;
  bleedHeightMm: number;
  outerCutPaths: string[];
  bleedPaths: string[];
  creaseLines: CreaseLine[];
  specialCutouts: SpecialCutout[];
  panelLabels: PanelLabel[];
  dimensionLines: DimensionCallout[];
  specsSummary: {
    label: string;
    value: string;
  }[];
  engineeringNotes: string[];
  splitSheetWarning?: string;
}

export const BOARD_CALIPERS: BoardCaliperMeta[] = [
  { id: '300gsm', label: '300 GSM Ivory SBS (0.4mm)', thicknessMm: 0.4, description: 'Light retail & pharma mono-cartons' },
  { id: '350gsm', label: '350 GSM Food/Art SBS (0.45mm)', thicknessMm: 0.45, description: 'Standard bakery & retail display boxes' },
  { id: '400gsm', label: '400 GSM Heavy Duplex/SBS (0.55mm)', thicknessMm: 0.55, description: 'Heavy hangers & hardware packaging' },
  { id: 'eflute', label: 'E-Flute Corrugated (1.5mm)', thicknessMm: 1.5, description: 'Crush-resistant appliance & e-commerce boxes' },
  { id: 'rigid2mm', label: '1200 GSM Rigid Greyboard (2.0mm)', thicknessMm: 2.0, description: 'V-grooved chipboard core for luxury setup boxes' },
];

export const DIELINE_CATEGORIES: DielineCategoryMeta[] = [
  {
    id: 'bakery-boxes',
    label: 'Bakery Boxes',
    shortLabel: 'Bakery',
    structureName: 'Front-Lock Flip-Top Display Bakery Carton',
    ecmaCode: 'ECMA B40 · Food Display',
    description: 'Flip-open pastry & cake carton with clear PET showcase window, dust wings, and 1-2-3 interlocking base.',
    recommendedCaliper: '350gsm',
    presets: [
      { name: 'Window Flip-Top Bakery Box', productId: 'bakery-window-flip-box', l: 220, w: 160, h: 85 },
      { name: 'Square Cake Box', productId: 'bakery-square-cake-box', l: 200, w: 200, h: 180 },
      { name: 'Long Pastry & Eclair Box', productId: 'bakery-long-eclair-box', l: 260, w: 110, h: 80 },
      { name: 'Donut Window Tray', productId: 'bakery-donut-window-tray', l: 280, w: 200, h: 75 },
      { name: 'Curved Gable Carrier', productId: 'bakery-gable-carry-box', l: 210, w: 150, h: 165 },
    ],
    engineeringNotes: [
      'Food-grade virgin SBS interior suitable for direct bakery contact.',
      'Integrated PET window margin leaves 14mm glue border around lid perimeter.',
      '1-2-3 snap bottom prevents base sagging with heavy cakes.',
    ],
  },
  {
    id: 'carry-bags',
    label: 'Carry Bags',
    shortLabel: 'Carry Bags',
    structureName: 'Square-Bottom Gusseted Shopping Carry Bag',
    ecmaCode: 'EP-BAG · Turn-Top Gusset',
    description: 'Flat open shopping bag die with 40mm top cuff reinforcement, centered V-gusset creases, and square glued base.',
    recommendedCaliper: '300gsm',
    presets: [
      { name: 'Die-Cut Oval Carry Bag', productId: 'carry-bag-diecut-oval', l: 240, w: 100, h: 320 },
      { name: 'Arched Loop Boutique Bag', productId: 'carry-bag-arched-loop', l: 250, w: 110, h: 330 },
      { name: 'Luxury Rope-Handle Bag', productId: 'carry-bag-rope-luxury', l: 260, w: 120, h: 360 },
      { name: 'Wide Takeout Carry Bag', productId: 'carry-bag-wide-takeout', l: 310, w: 180, h: 260 },
    ],
    engineeringNotes: [
      'Top 40mm inward cuff reinforces rope eyelets / die-cut oval grip.',
      '45° bottom gusset V-creases fold cleanly into a flat load-bearing base.',
      'Recommended 400 GSM loose base board insert for heavy bottles or cake boxes.',
    ],
  },
  {
    id: 'electronics-boxes',
    label: 'Electronics Boxes',
    shortLabel: 'Electronics',
    structureName: 'Reinforced Euro-Slot Hang-Tab Electronics Carton',
    ecmaCode: 'ECMA A60 · Euro Header',
    description: 'High-rigidity consumer tech retail carton with 32×10mm pegboard Euro-slot header, friction lid, and snap-lock base.',
    recommendedCaliper: '400gsm',
    presets: [
      { name: 'Vertical Euro-Slot Charger Box', productId: 'electronics-vertical-euro-box', l: 105, w: 45, h: 185 },
      { name: 'Wide Gadget & Hardware Box', productId: 'electronics-wide-euro-box', l: 175, w: 60, h: 195 },
      { name: 'Handle-Top Appliance Box', productId: 'electronics-tall-handle-box', l: 190, w: 140, h: 290 },
    ],
    engineeringNotes: [
      'Centered 32×10mm Euro-slot cutout compatible with global retail peg hooks.',
      'Double-ply rear extension resists tearing under 500g–1.5kg tech hardware.',
      'Interlocking 1-2-3 bottom provides fast assembly on packing lines.',
    ],
  },
  {
    id: 'hanger-boxes',
    label: 'Hanger Boxes',
    shortLabel: 'Hanger',
    structureName: 'Stepped-Billboard Retail Hanger Display Box',
    ecmaCode: 'EP-HNG · Stepped Peg Header',
    description: 'Retail shelf & rack hanger box with angled stepped header billboard, oblong hanger slot, and optional front window.',
    recommendedCaliper: '400gsm',
    presets: [
      { name: 'Arched Header Hanger Box', productId: 'hanger-arched-euro-box', l: 160, w: 55, h: 145 },
      { name: 'Stepped-Shoulder Hanger Carton', productId: 'hanger-stepped-slim-box', l: 210, w: 50, h: 135 },
      { name: 'Wide Stepped Display Box', productId: 'hanger-wide-stepped-box', l: 240, w: 65, h: 165 },
      { name: 'Wide Pegboard Carry Hanger', productId: 'hanger-heavy-pegboard-box', l: 270, w: 75, h: 150 },
      { name: 'Tall Header Cut-Out Box', productId: 'hanger-tall-header-box', l: 240, w: 90, h: 180 },
    ],
    engineeringNotes: [
      'Angled stepped shoulders frame the billboard header cleanly on display racks.',
      'Supports optional front PET window cutout inside front panel.',
      '15mm side glue flap with pre-broken score lines for crisp edge bonding.',
    ],
  },
  {
    id: 'medicine-boxes',
    label: 'Medicine & Pharma',
    shortLabel: 'Pharma',
    structureName: 'Pharma Reverse-Tuck End Mono-Carton',
    ecmaCode: 'ECMA A2120 · Reverse Tuck',
    description: 'Pharmaceutical & nutraceutical reverse-tuck folding carton with top & opposite bottom tuck flaps plus Batch/EXP overprint zone.',
    recommendedCaliper: '300gsm',
    presets: [
      { name: 'Clinical Blister Medicine Box', productId: 'medicine-tuck-pharma-box', l: 130, w: 30, h: 95 },
      { name: 'Herbal & Extract Carton', productId: 'medicine-herbal-carton', l: 150, w: 45, h: 95 },
      { name: 'Syrup / Bottle Pharma Box', productId: 'medicine-vertical-bottle-box', l: 65, w: 65, h: 145 },
      { name: 'Supplement Hanger Pack', productId: 'medicine-supplement-hanger-box', l: 100, w: 40, h: 190 },
    ],
    engineeringNotes: [
      'Reverse-tuck layout alternates top & bottom flaps for optimal press-sheet nesting.',
      'Includes anti-splay dust-flap reliefs for automated high-speed cartoning.',
      'Dedicated Batch/MFG/EXP/Braille safe zone mapped on side & back panels.',
    ],
  },
  {
    id: 'rigid-boxes',
    label: 'Rigid Boxes',
    shortLabel: 'Rigid',
    structureName: 'Two-Piece Telescoping Chipboard Lid & Base',
    ecmaCode: 'EP-RGD · V-Groove Chipboard',
    description: 'Unfolded 2.0mm chipboard setup templates for BOTH telescoping outer lid and inner tray base, including 18mm wrap turn-in bleed.',
    recommendedCaliper: 'rigid2mm',
    presets: [
      { name: 'Two-Piece Perfume / Watch Rigid', productId: 'rigid-two-piece-box', l: 260, w: 200, h: 85 },
      { name: 'Magnetic / Gift Setup Box', productId: 'rigid-magnetic-flip-box', l: 310, w: 220, h: 95 },
      { name: 'Compact Jewelry Rigid Box', productId: 'rigid-two-piece-box', l: 120, w: 120, h: 55 },
    ],
    engineeringNotes: [
      'Outer Lid automatically adds +(2 × chipboard wall + 2mm) sliding tolerance.',
      '90° V-grooved fold seams yield razor-sharp luxury box edges without bulges.',
      'Outer dotted green border shows 18mm coated art-paper wrap turn-in allowance.',
    ],
  },
];

export function clampMm(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function convertToMm(val: number, unit: 'mm' | 'cm' | 'inches'): number {
  if (!Number.isFinite(val)) return 100;
  if (unit === 'inches') return Math.round(val * 25.4);
  if (unit === 'cm') return Math.round(val * 10);
  return Math.round(val);
}

export function convertFromMm(mm: number, unit: 'mm' | 'cm' | 'inches'): string {
  if (unit === 'inches') return (mm / 25.4).toFixed(2);
  if (unit === 'cm') return (mm / 10).toFixed(1);
  return String(Math.round(mm));
}

export function parseDimensionsToMm(dimStr: string): { l: number; w: number; h: number } | null {
  if (!dimStr) return null;
  const nums = dimStr.match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 3) return null;
  const isInches = /\b(in|inch|inches)\b/i.test(dimStr);
  const isCm = /\bcm\b/i.test(dimStr);
  const mult = isInches ? 25.4 : isCm ? 10 : 1;
  return {
    l: clampMm(parseFloat(nums[0]) * mult, 30, 800),
    w: clampMm(parseFloat(nums[1]) * mult, 20, 600),
    h: clampMm(parseFloat(nums[2]) * mult, 25, 800),
  };
}

export function mapCategoryToDielineId(categorySlugOrId?: string, productId?: string): DielineCategoryId {
  const s = `${categorySlugOrId || ''} ${productId || ''}`.toLowerCase();
  if (s.includes('bakery') || s.includes('cake') || s.includes('donut') || s.includes('gable')) return 'bakery-boxes';
  if (s.includes('carry') || s.includes('bag') || s.includes('tote')) return 'carry-bags';
  if (s.includes('electric') || s.includes('electronic') || s.includes('gadget')) return 'electronics-boxes';
  if (s.includes('hanger') || s.includes('peg')) return 'hanger-boxes';
  if (s.includes('medicine') || s.includes('pharma') || s.includes('supplement') || s.includes('herbal')) return 'medicine-boxes';
  if (s.includes('rigid') || s.includes('magnetic') || s.includes('telescope')) return 'rigid-boxes';
  return 'bakery-boxes';
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return [
    `M ${x + rr} ${y}`,
    `L ${x + w - rr} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + rr}`,
    `L ${x + w} ${y + h - rr}`,
    `Q ${x + w} ${y + h} ${x + w - rr} ${y + h}`,
    `L ${x + rr} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - rr}`,
    `L ${x} ${y + rr}`,
    `Q ${x} ${y} ${x + rr} ${y}`,
    'Z',
  ].join(' ');
}

export function buildDielineBlueprint(params: {
  categoryId: DielineCategoryId;
  l: number;
  w: number;
  h: number;
  caliperId?: BoardCaliperId;
}): DielineBlueprint {
  const catMeta = DIELINE_CATEGORIES.find((c) => c.id === params.categoryId) || DIELINE_CATEGORIES[0];
  const caliper =
    BOARD_CALIPERS.find((b) => b.id === (params.caliperId || catMeta.recommendedCaliper)) ||
    BOARD_CALIPERS[1];

  const L = clampMm(params.l, 35, 700);
  const W = clampMm(params.w, 20, 500);
  const H = clampMm(params.h, 30, 700);

  const outerCutPaths: string[] = [];
  const bleedPaths: string[] = [];
  const creaseLines: CreaseLine[] = [];
  const specialCutouts: SpecialCutout[] = [];
  const panelLabels: PanelLabel[] = [];
  const dimensionLines: DimensionCallout[] = [];
  let sheetWidthMm = 0;
  let sheetHeightMm = 0;
  let bleed = 3;
  let splitSheetWarning: string | undefined;
  const extraSpecs: { label: string; value: string }[] = [];

  if (params.categoryId === 'bakery-boxes') {
    const gt = 16;
    const tuckH = clampMm(Math.round(Math.min(H * 0.34, W * 0.25, 32)), 18, 34);
    const latchExtra = 10;
    const lidH = W;
    const dustH = clampMm(Math.round(Math.min(W * 0.62, H * 0.6, 65)), 24, 65);
    const botH = clampMm(Math.round(Math.min(W * 0.64, 72)), 26, 72);
    const lockH = Math.round(botH * 0.72);

    const x0 = 0;
    const x1 = gt;
    const x2 = x1 + W;
    const x3 = x2 + L;
    const x4 = x3 + W;
    const x5 = x4 + L;

    const yTuckTop = latchExtra;
    const yLidTop = yTuckTop + tuckH;
    const yBodyTop = yLidTop + lidH;
    const yBodyBot = yBodyTop + H;
    const yBotMax = yBodyBot + botH;

    sheetWidthMm = x5;
    sheetHeightMm = yBotMax;

    const rTuck = Math.min(12, L * 0.14);
    const thumbW = Math.min(48, L * 0.34);
    const lidCenter = x2 + L / 2;

    // Unified Perimeter Cut Outline
    const cutD = [
      // Left bevel glue tab
      `M ${x1} ${yBodyTop}`,
      `L ${x0} ${yBodyTop + 7}`,
      `L ${x0} ${yBodyBot - 7}`,
      `L ${x1} ${yBodyBot}`,
      // Bottom Left Dust Flap (W1)
      `L ${x1 + 5} ${yBodyBot + Math.round(botH * 0.72)}`,
      `L ${x2 - 5} ${yBodyBot + Math.round(botH * 0.72)}`,
      `L ${x2} ${yBodyBot}`,
      // Bottom Lock Base under L1
      `L ${x2 + 4} ${yBodyBot + botH}`,
      `L ${x3 - 4} ${yBodyBot + botH}`,
      `L ${x3} ${yBodyBot}`,
      // Bottom Right Dust Flap (W2)
      `L ${x3 + 5} ${yBodyBot + Math.round(botH * 0.72)}`,
      `L ${x4 - 5} ${yBodyBot + Math.round(botH * 0.72)}`,
      `L ${x4} ${yBodyBot}`,
      // Bottom Lock Tongue under L2
      `L ${x4 + 6} ${yBodyBot + lockH}`,
      `L ${x5 - 6} ${yBodyBot + lockH}`,
      `L ${x5} ${yBodyBot}`,
      // Right Edge
      `L ${x5} ${yBodyTop}`,
      // Upper Front Right
      `L ${x4} ${yBodyTop}`,
      // Top Dust Flap (W2)
      `L ${x4 - 5} ${yBodyTop - dustH}`,
      `L ${x3 + 5} ${yBodyTop - dustH}`,
      `L ${x3} ${yBodyTop}`,
      // Back Lid + Front Tuck Flap + Thumb Tab
      `L ${x3} ${yLidTop}`,
      `L ${x3 - rTuck} ${yTuckTop}`,
      `L ${lidCenter + thumbW / 2} ${yTuckTop}`,
      `Q ${lidCenter + thumbW / 2 - 4} 0 ${lidCenter + thumbW / 2 - 12} 0`,
      `L ${lidCenter - thumbW / 2 + 12} 0`,
      `Q ${lidCenter - thumbW / 2 + 4} 0 ${lidCenter - thumbW / 2} ${yTuckTop}`,
      `L ${x2 + rTuck} ${yTuckTop}`,
      `L ${x2} ${yLidTop}`,
      `L ${x2} ${yBodyTop}`,
      // Top Dust Flap (W1)
      `L ${x2 - 5} ${yBodyTop - dustH}`,
      `L ${x1 + 5} ${yBodyTop - dustH}`,
      `L ${x1} ${yBodyTop}`,
      'Z',
    ].join(' ');
    outerCutPaths.push(cutD);

    // Side Lid Wings (only drawn cleanly above dust-flap clearance)
    if (lidH > dustH + 24) {
      const wingBot = yBodyTop - dustH - 6;
      outerCutPaths.push(
        `M ${x2} ${yLidTop + 8} L ${x2 - 14} ${yLidTop + 14} L ${x2 - 14} ${wingBot - 6} L ${x2} ${wingBot}`,
        `M ${x3} ${yLidTop + 8} L ${x3 + 14} ${yLidTop + 14} L ${x3 + 14} ${wingBot - 6} L ${x3} ${wingBot}`
      );
    }

    // Clear PET Display Window inside Top Lid
    const winPadX = clampMm(Math.round(L * 0.14), 16, 28);
    const winPadY = clampMm(Math.round(W * 0.16), 16, 26);
    if (L > 70 && W > 60) {
      const winW = L - winPadX * 2;
      const winH = lidH - winPadY * 2;
      specialCutouts.push({
        d: roundedRectPath(x2 + winPadX, yLidTop + winPadY, winW, winH, 8),
        label: `PET WINDOW (${winW} × ${winH} mm)`,
        labelX: x2 + L / 2,
        labelY: yLidTop + lidH / 2,
        variant: 'cutout',
      });
    }

    // Crease Lines
    creaseLines.push(
      { x1: x1, y1: yBodyTop, x2: x1, y2: yBodyBot },
      { x1: x2, y1: yLidTop + 10, x2: x2, y2: yBodyBot },
      { x1: x3, y1: yLidTop + 10, x2: x3, y2: yBodyBot },
      { x1: x4, y1: yBodyTop, x2: x4, y2: yBodyBot },
      { x1: x1, y1: yBodyTop, x2: x5, y2: yBodyTop },
      { x1: x1, y1: yBodyBot, x2: x5, y2: yBodyBot },
      { x1: x2, y1: yLidTop, x2: x3, y2: yLidTop }
    );

    // Bleed Rect around outer bounds
    bleedPaths.push(roundedRectPath(-bleed, -bleed, sheetWidthMm + bleed * 2, sheetHeightMm + bleed * 2, 4));

    // Panel Labels
    panelLabels.push(
      { x: x0 + gt / 2, y: yBodyTop + H / 2, title: 'GLUE', subtitle: `${gt}mm`, rotate: -90 },
      { x: x1 + W / 2, y: yBodyTop + H / 2, title: 'LEFT SIDE', subtitle: `${W} × ${H} mm` },
      { x: x2 + L / 2, y: yBodyTop + H / 2, title: 'BACK PANEL', subtitle: `${L} × ${H} mm` },
      { x: x3 + W / 2, y: yBodyTop + H / 2, title: 'RIGHT SIDE', subtitle: `${W} × ${H} mm` },
      { x: x4 + L / 2, y: yBodyTop + H / 2, title: 'FRONT PANEL', subtitle: `${L} × ${H} mm` },
      { x: x2 + L / 2, y: yLidTop + 11, title: 'HINGED LID', subtitle: `${L} × ${W} mm` },
      { x: x2 + L / 2, y: yBodyBot + botH / 2, title: '1-2-3 BASE', subtitle: `${botH}mm` }
    );

    // Dimensions
    dimensionLines.push(
      { x1: x0, y1: yBodyTop, x2: x1, y2: yBodyTop, text: `${gt}`, side: 'top', level: 1 },
      { x1: x1, y1: yBodyTop, x2: x2, y2: yBodyTop, text: `${W} mm`, side: 'top', level: 1 },
      { x1: x2, y1: 0, x2: x3, y2: 0, text: `${L} mm`, side: 'top', level: 1 },
      { x1: x3, y1: yBodyTop, x2: x4, y2: yBodyTop, text: `${W} mm`, side: 'top', level: 1 },
      { x1: x4, y1: yBodyTop, x2: x5, y2: yBodyTop, text: `${L} mm`, side: 'top', level: 1 },
      { x1: 0, y1: 0, x2: sheetWidthMm, y2: 0, text: `FLAT SHEET WIDTH: ${sheetWidthMm} mm`, side: 'top', level: 2 },
      { x1: x5, y1: yLidTop, x2: x5, y2: yBodyTop, text: `W=${lidH}`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyTop, x2: x5, y2: yBodyBot, text: `H=${H} mm`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyBot, x2: x5, y2: yBodyBot + lockH, text: `${lockH}`, side: 'right', level: 1 },
      { x1: sheetWidthMm, y1: 0, x2: sheetWidthMm, y2: sheetHeightMm, text: `FLAT HEIGHT: ${sheetHeightMm} mm`, side: 'right', level: 2 }
    );

    extraSpecs.push(
      { label: 'Flip Lid + Tuck', value: `${lidH} + ${tuckH} mm` },
      { label: 'Glue Seam Tab', value: `${gt} mm` }
    );
  } else if (params.categoryId === 'carry-bags') {
    const gt = 18;
    const cuff = 40;
    const botFold = Math.round(W * 0.5 + 18);

    const x0 = 0;
    const x1 = gt;
    const x2 = x1 + L;
    const x3 = x2 + W;
    const x4 = x3 + L;
    const x5 = x4 + W;

    const y0 = 0;
    const yCuff = cuff;
    const yBotCrease = yCuff + H;
    const yMax = yBotCrease + botFold;

    sheetWidthMm = x5;
    sheetHeightMm = yMax;

    if (sheetWidthMm > 980) {
      splitSheetWarning = `Sheet width (${sheetWidthMm}mm) exceeds standard 1000mm press bed — manufactured as 2 joined half-sheets.`;
    }

    // Outer perimeter cut
    outerCutPaths.push(
      [
        `M ${x1} ${y0}`,
        `L ${x5} ${y0}`,
        `L ${x5} ${yMax}`,
        `L ${x1} ${yMax}`,
        `L ${x1} ${yBotCrease}`,
        `L ${x0} ${yBotCrease - 8}`,
        `L ${x0} ${yCuff + 8}`,
        `L ${x1} ${yCuff}`,
        'Z',
      ].join(' ')
    );

    // Crease lines: vertical panel dividers + top cuff + bottom fold + center gusset folds + 45° bottom V-gussets
    const g1Mid = x2 + W / 2;
    const g2Mid = x4 + W / 2;
    const triH = Math.round(W / 2);

    creaseLines.push(
      { x1: x1, y1: yCuff, x2: x1, y2: yBotCrease },
      { x1: x2, y1: y0, x2: x2, y2: yMax },
      { x1: x3, y1: y0, x2: x3, y2: yMax },
      { x1: x4, y1: y0, x2: x4, y2: yMax },
      { x1: g1Mid, y1: y0, x2: g1Mid, y2: yBotCrease, kind: 'perforation' },
      { x1: g2Mid, y1: y0, x2: g2Mid, y2: yBotCrease, kind: 'perforation' },
      { x1: x1, y1: yCuff, x2: x5, y2: yCuff },
      { x1: x1, y1: yBotCrease, x2: x5, y2: yBotCrease },
      { x1: x1, y1: yBotCrease + triH, x2: x5, y2: yBotCrease + triH, kind: 'perforation' },
      // Classic 45-degree carry bag bottom gusset folds
      { x1: x2, y1: yBotCrease, x2: g1Mid, y2: yBotCrease - triH, kind: 'miter' },
      { x1: x3, y1: yBotCrease, x2: g1Mid, y2: yBotCrease - triH, kind: 'miter' },
      { x1: g1Mid, y1: yBotCrease + triH, x2: x2, y2: yBotCrease, kind: 'miter' },
      { x1: g1Mid, y1: yBotCrease + triH, x2: x3, y2: yBotCrease, kind: 'miter' },
      { x1: x4, y1: yBotCrease, x2: g2Mid, y2: yBotCrease - triH, kind: 'miter' },
      { x1: x5, y1: yBotCrease, x2: g2Mid, y2: yBotCrease - triH, kind: 'miter' },
      { x1: g2Mid, y1: yBotCrease + triH, x2: x4, y2: yBotCrease, kind: 'miter' },
      { x1: g2Mid, y1: yBotCrease + triH, x2: x5, y2: yBotCrease, kind: 'miter' }
    );

    // Rope Eyelet Holes / Die-Cut Handle Punch Zones on Front & Back faces
    const holeSpan = clampMm(Math.round(L * 0.44), 60, 140);
    const holeY = yCuff + 22;
    const holeR = 4.5;
    for (const faceStart of [x1, x3]) {
      const cx = faceStart + L / 2;
      const hx1 = cx - holeSpan / 2;
      const hx2 = cx + holeSpan / 2;
      specialCutouts.push(
        {
          d: `M ${hx1 - holeR} ${holeY} a ${holeR} ${holeR} 0 1 0 ${holeR * 2} 0 a ${holeR} ${holeR} 0 1 0 ${-holeR * 2} 0`,
          variant: 'hole',
        },
        {
          d: `M ${hx2 - holeR} ${holeY} a ${holeR} ${holeR} 0 1 0 ${holeR * 2} 0 a ${holeR} ${holeR} 0 1 0 ${-holeR * 2} 0`,
          variant: 'hole',
          label: `HANDLE EYELETS (${holeSpan}mm)`,
          labelX: cx,
          labelY: holeY + 18,
        }
      );
    }

    bleedPaths.push(roundedRectPath(-bleed, -bleed, sheetWidthMm + bleed * 2, sheetHeightMm + bleed * 2, 4));

    panelLabels.push(
      { x: x0 + gt / 2, y: yCuff + H / 2, title: 'GLUE', subtitle: `${gt}mm`, rotate: -90 },
      { x: x1 + L / 2, y: yCuff + H / 2, title: 'FRONT FACE', subtitle: `${L} × ${H} mm` },
      { x: x2 + W / 2, y: yCuff + H / 2, title: 'GUSSET 1', subtitle: `${W} mm`, rotate: -90 },
      { x: x3 + L / 2, y: yCuff + H / 2, title: 'BACK FACE', subtitle: `${L} × ${H} mm` },
      { x: x4 + W / 2, y: yCuff + H / 2, title: 'GUSSET 2', subtitle: `${W} mm`, rotate: -90 },
      { x: x1 + L / 2, y: yCuff / 2, title: 'TURN-TOP CUFF', subtitle: `${cuff}mm` },
      { x: x1 + L / 2, y: yBotCrease + botFold / 2, title: 'BASE FOLD + GLUE', subtitle: `${botFold}mm` }
    );

    dimensionLines.push(
      { x1: x0, y1: yCuff, x2: x1, y2: yCuff, text: `${gt}`, side: 'top', level: 1 },
      { x1: x1, y1: 0, x2: x2, y2: 0, text: `${L} mm`, side: 'top', level: 1 },
      { x1: x2, y1: 0, x2: x3, y2: 0, text: `${W} mm`, side: 'top', level: 1 },
      { x1: x3, y1: 0, x2: x4, y2: 0, text: `${L} mm`, side: 'top', level: 1 },
      { x1: x4, y1: 0, x2: x5, y2: 0, text: `${W} mm`, side: 'top', level: 1 },
      { x1: 0, y1: 0, x2: sheetWidthMm, y2: 0, text: `FLAT BAG SHEET: ${sheetWidthMm} mm`, side: 'top', level: 2 },
      { x1: x5, y1: 0, x2: x5, y2: yCuff, text: `${cuff}`, side: 'right', level: 1 },
      { x1: x5, y1: yCuff, x2: x5, y2: yBotCrease, text: `H=${H} mm`, side: 'right', level: 1 },
      { x1: x5, y1: yBotCrease, x2: x5, y2: yMax, text: `${botFold}`, side: 'right', level: 1 },
      { x1: sheetWidthMm, y1: 0, x2: sheetWidthMm, y2: sheetHeightMm, text: `TOTAL HEIGHT: ${sheetHeightMm} mm`, side: 'right', level: 2 }
    );

    extraSpecs.push(
      { label: 'Top Fold Cuff', value: `${cuff} mm` },
      { label: 'Bottom Gusset Fold', value: `${botFold} mm` }
    );
  } else if (params.categoryId === 'electronics-boxes' || params.categoryId === 'hanger-boxes') {
    const isHanger = params.categoryId === 'hanger-boxes';
    const gt = 15;
    const headerH = isHanger
      ? clampMm(Math.round(H * 0.34), 40, 68)
      : clampMm(Math.round(Math.min(H * 0.24, 42)), 32, 44);
    const tuckH = clampMm(Math.round(Math.min(W * 0.56, 28)), 16, 28);
    const lidH = W;
    const dustH = clampMm(Math.round(Math.min(W * 0.72, 46)), 20, 46);
    const botH = clampMm(Math.round(Math.min(W * 0.72, 56)), 22, 56);

    const topLidTotal = lidH + tuckH;
    const topMax = Math.max(topLidTotal, headerH);

    const x0 = 0;
    const x1 = gt;
    const x2 = x1 + W;
    const x3 = x2 + L;
    const x4 = x3 + W;
    const x5 = x4 + L;

    const yBodyTop = topMax;
    const yBodyBot = yBodyTop + H;
    const yBotMax = yBodyBot + botH;

    sheetWidthMm = x5;
    sheetHeightMm = yBotMax;

    // Back panel header shape (stepped billboard for Hanger Box, crisp reinforced header for Electronics)
    const yHdrTop = yBodyTop - headerH;
    const stepIn = isHanger ? clampMm(Math.round(L * 0.08), 8, 16) : 4;
    const yLidLine = yBodyTop - lidH;
    const yTuckLine = yLidLine - tuckH;

    outerCutPaths.push(
      [
        `M ${x1} ${yBodyTop}`,
        `L ${x0} ${yBodyTop + 6}`,
        `L ${x0} ${yBodyBot - 6}`,
        `L ${x1} ${yBodyBot}`,
        // Bottom Dust 1
        `L ${x1 + 4} ${yBodyBot + Math.round(botH * 0.65)}`,
        `L ${x2 - 4} ${yBodyBot + Math.round(botH * 0.65)}`,
        `L ${x2} ${yBodyBot}`,
        // Bottom Snap Lock Front
        `L ${x2 + 3} ${yBodyBot + botH}`,
        `L ${x3 - 3} ${yBodyBot + botH}`,
        `L ${x3} ${yBodyBot}`,
        // Bottom Dust 2
        `L ${x3 + 4} ${yBodyBot + Math.round(botH * 0.65)}`,
        `L ${x4 - 4} ${yBodyBot + Math.round(botH * 0.65)}`,
        `L ${x4} ${yBodyBot}`,
        // Bottom Base Under Back Panel
        `L ${x4 + 5} ${yBodyBot + Math.round(botH * 0.8)}`,
        `L ${x5 - 5} ${yBodyBot + Math.round(botH * 0.8)}`,
        `L ${x5} ${yBodyBot}`,
        // Up Back Right to Stepped Header
        `L ${x5} ${yBodyTop - (isHanger ? 12 : 0)}`,
        `L ${x5 - stepIn} ${yHdrTop + 8}`,
        `Q ${x5 - stepIn} ${yHdrTop} ${x5 - stepIn - 8} ${yHdrTop}`,
        `L ${x4 + stepIn + 8} ${yHdrTop}`,
        `Q ${x4 + stepIn} ${yHdrTop} ${x4 + stepIn} ${yHdrTop + 8}`,
        `L ${x4} ${yBodyTop - (isHanger ? 12 : 0)}`,
        `L ${x4} ${yBodyTop}`,
        // Top Dust 2
        `L ${x4 - 4} ${yBodyTop - dustH}`,
        `L ${x3 + 4} ${yBodyTop - dustH}`,
        `L ${x3} ${yBodyTop}`,
        // Top Lid + Tuck Flap above Front Panel (L1)
        `L ${x3} ${yLidLine}`,
        `L ${x3 - 6} ${yTuckLine}`,
        `L ${x2 + 6} ${yTuckLine}`,
        `L ${x2} ${yLidLine}`,
        `L ${x2} ${yBodyTop}`,
        // Top Dust 1
        `L ${x2 - 4} ${yBodyTop - dustH}`,
        `L ${x1 + 4} ${yBodyTop - dustH}`,
        `L ${x1} ${yBodyTop}`,
      ].join(' ')
    );

    // Euro-Slot / Pegboard Hanger Punch Cutout inside Header
    const slotW = clampMm(isHanger ? 38 : 32, 22, Math.round(L * 0.55));
    const slotH = isHanger ? 11 : 9;
    const slotCx = x4 + L / 2;
    const slotCy = yHdrTop + Math.round(headerH * 0.44);
    specialCutouts.push({
      d: roundedRectPath(slotCx - slotW / 2, slotCy - slotH / 2, slotW, slotH, slotH / 2),
      label: `EURO PEG SLOT (${slotW}×${slotH}mm)`,
      labelX: slotCx,
      labelY: slotCy + slotH + 8,
      variant: 'cutout',
    });

    // Optional Showcase Window Zone inside Front Panel for Hanger Box
    if (isHanger && L >= 90 && H >= 85) {
      const wW = Math.round(L * 0.62);
      const wH = Math.round(H * 0.48);
      specialCutouts.push({
        d: roundedRectPath(x2 + (L - wW) / 2, yBodyTop + (H - wH) / 2, wW, wH, 8),
        label: `DISPLAY WINDOW (${wW}×${wH}mm)`,
        labelX: x2 + L / 2,
        labelY: yBodyTop + H / 2 + wH / 2 - 8,
        variant: 'zone',
      });
    }

    creaseLines.push(
      { x1: x1, y1: yBodyTop, x2: x1, y2: yBodyBot },
      { x1: x2, y1: yBodyTop, x2: x2, y2: yBodyBot },
      { x1: x3, y1: yBodyTop, x2: x3, y2: yBodyBot },
      { x1: x4, y1: yBodyTop, x2: x4, y2: yBodyBot },
      { x1: x1, y1: yBodyTop, x2: x5, y2: yBodyTop },
      { x1: x1, y1: yBodyBot, x2: x5, y2: yBodyBot },
      { x1: x2, y1: yLidLine, x2: x3, y2: yLidLine }
    );

    bleedPaths.push(roundedRectPath(-bleed, -bleed, sheetWidthMm + bleed * 2, sheetHeightMm + bleed * 2, 4));

    panelLabels.push(
      { x: x0 + gt / 2, y: yBodyTop + H / 2, title: 'GLUE', subtitle: `${gt}mm`, rotate: -90 },
      { x: x1 + W / 2, y: yBodyTop + H / 2, title: 'SIDE', subtitle: `${W}×${H}`, rotate: -90 },
      { x: x2 + L / 2, y: yBodyTop + H / 2, title: 'FRONT DISPLAY', subtitle: `${L} × ${H} mm` },
      { x: x3 + W / 2, y: yBodyTop + H / 2, title: 'SIDE', subtitle: `${W}×${H}`, rotate: -90 },
      { x: x4 + L / 2, y: yBodyTop + H / 2, title: 'BACK PANEL', subtitle: `${L} × ${H} mm` },
      { x: x2 + L / 2, y: yLidLine + lidH / 2, title: 'TOP TUCK', subtitle: `${L}×${W}` },
      { x: x4 + L / 2, y: yHdrTop + headerH * 0.78, title: isHanger ? 'STEPPED HEADER' : 'HANG TAB', subtitle: `${headerH}mm` }
    );

    dimensionLines.push(
      { x1: x1, y1: yBodyTop, x2: x2, y2: yBodyTop, text: `${W}`, side: 'top', level: 1 },
      { x1: x2, y1: yTuckLine, x2: x3, y2: yTuckLine, text: `${L} mm`, side: 'top', level: 1 },
      { x1: x3, y1: yBodyTop, x2: x4, y2: yBodyTop, text: `${W}`, side: 'top', level: 1 },
      { x1: x4, y1: yHdrTop, x2: x5, y2: yHdrTop, text: `${L} mm`, side: 'top', level: 1 },
      { x1: 0, y1: 0, x2: sheetWidthMm, y2: 0, text: `FLAT SHEET WIDTH: ${sheetWidthMm} mm`, side: 'top', level: 2 },
      { x1: x5, y1: yHdrTop, x2: x5, y2: yBodyTop, text: `${headerH}`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyTop, x2: x5, y2: yBodyBot, text: `H=${H} mm`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyBot, x2: x5, y2: yBotMax, text: `${botH}`, side: 'right', level: 1 },
      { x1: sheetWidthMm, y1: 0, x2: sheetWidthMm, y2: sheetHeightMm, text: `FLAT HEIGHT: ${sheetHeightMm} mm`, side: 'right', level: 2 }
    );

    extraSpecs.push(
      { label: isHanger ? 'Stepped Header' : 'Euro-Slot Header', value: `${headerH} mm (${slotW}×${slotH} slot)` },
      { label: 'Snap-Lock Base', value: `${botH} mm` }
    );
  } else if (params.categoryId === 'medicine-boxes') {
    const gt = 14;
    const tuckH = clampMm(Math.round(Math.min(W * 0.58, 24)), 14, 24);
    const dustH = clampMm(Math.round(Math.min(W * 0.7, 42)), 16, 42);
    const topTotal = W + tuckH;
    const botTotal = W + tuckH;

    const x0 = 0;
    const x1 = gt;
    const x2 = x1 + W;
    const x3 = x2 + L;
    const x4 = x3 + W;
    const x5 = x4 + L;

    const yBodyTop = topTotal;
    const yBodyBot = yBodyTop + H;
    const yMax = yBodyBot + botTotal;

    sheetWidthMm = x5;
    sheetHeightMm = yMax;

    const rTuck = Math.min(8, L * 0.14);

    // Classic Reverse Tuck End Carton
    outerCutPaths.push(
      [
        `M ${x1} ${yBodyTop}`,
        `L ${x0} ${yBodyTop + 5}`,
        `L ${x0} ${yBodyBot - 5}`,
        `L ${x1} ${yBodyBot}`,
        // Bottom Dust Flap 1 (under W1)
        `L ${x1 + 3} ${yBodyBot + dustH}`,
        `L ${x2 - 3} ${yBodyBot + dustH}`,
        `L ${x2} ${yBodyBot}`,
        // No flap on bottom of L1 (Reverse tuck!) -> go across bottom crease of L1
        `L ${x3} ${yBodyBot}`,
        // Bottom Dust Flap 2 (under W2)
        `L ${x3 + 3} ${yBodyBot + dustH}`,
        `L ${x4 - 3} ${yBodyBot + dustH}`,
        `L ${x4} ${yBodyBot}`,
        // Bottom Reverse Tuck Lid + Flap under L2
        `L ${x4} ${yBodyBot + W}`,
        `L ${x4 + rTuck} ${yMax}`,
        `L ${x5 - rTuck} ${yMax}`,
        `L ${x5} ${yBodyBot + W}`,
        `L ${x5} ${yBodyTop}`,
        // No top lid on L2 -> across top crease of L2
        `L ${x4} ${yBodyTop}`,
        // Top Dust Flap 2 (under W2)
        `L ${x4 - 3} ${yBodyTop - dustH}`,
        `L ${x3 + 3} ${yBodyTop - dustH}`,
        `L ${x3} ${yBodyTop}`,
        // Top Tuck Lid + Rounded Flap above L1
        `L ${x3} ${yBodyTop - W}`,
        `L ${x3 - rTuck} 0`,
        `L ${x2 + rTuck} 0`,
        `L ${x2} ${yBodyTop - W}`,
        `L ${x2} ${yBodyTop}`,
        // Top Dust Flap 1 (under W1)
        `L ${x2 - 3} ${yBodyTop - dustH}`,
        `L ${x1 + 3} ${yBodyTop - dustH}`,
        `L ${x1} ${yBodyTop}`,
      ].join(' ')
    );

    // Regulatory Batch / MFG / EXP Overprint Zone inside Back Panel (L2)
    const lotW = Math.min(46, Math.round(L * 0.65));
    const lotH = Math.min(20, Math.round(H * 0.25));
    specialCutouts.push({
      d: roundedRectPath(x4 + L - lotW - 8, yBodyTop + H - lotH - 8, lotW, lotH, 3),
      label: 'BATCH / EXP ZONE',
      labelX: x4 + L - lotW / 2 - 8,
      labelY: yBodyTop + H - lotH / 2 - 8,
      variant: 'zone',
    });

    creaseLines.push(
      { x1: x1, y1: yBodyTop, x2: x1, y2: yBodyBot },
      { x1: x2, y1: yBodyTop, x2: x2, y2: yBodyBot },
      { x1: x3, y1: yBodyTop, x2: x3, y2: yBodyBot },
      { x1: x4, y1: yBodyTop, x2: x4, y2: yBodyBot },
      { x1: x1, y1: yBodyTop, x2: x5, y2: yBodyTop },
      { x1: x1, y1: yBodyBot, x2: x5, y2: yBodyBot },
      { x1: x2, y1: yBodyTop - W, x2: x3, y2: yBodyTop - W },
      { x1: x4, y1: yBodyBot + W, x2: x5, y2: yBodyBot + W }
    );

    bleedPaths.push(roundedRectPath(-bleed, -bleed, sheetWidthMm + bleed * 2, sheetHeightMm + bleed * 2, 4));

    panelLabels.push(
      { x: x0 + gt / 2, y: yBodyTop + H / 2, title: 'GLUE', subtitle: `${gt}mm`, rotate: -90 },
      { x: x1 + W / 2, y: yBodyTop + H / 2, title: 'SIDE', subtitle: `${W}×${H}`, rotate: -90 },
      { x: x2 + L / 2, y: yBodyTop + H / 2, title: 'FRONT PANEL', subtitle: `${L} × ${H} mm` },
      { x: x3 + W / 2, y: yBodyTop + H / 2, title: 'SIDE', subtitle: `${W}×${H}`, rotate: -90 },
      { x: x4 + L / 2, y: yBodyTop + H / 2, title: 'BACK REGULATORY', subtitle: `${L} × ${H} mm` },
      { x: x2 + L / 2, y: yBodyTop - W / 2, title: 'TOP TUCK', subtitle: `${L}×${W}` },
      { x: x4 + L / 2, y: yBodyBot + W / 2, title: 'REVERSE BOTTOM', subtitle: `${L}×${W}` }
    );

    dimensionLines.push(
      { x1: x1, y1: yBodyTop, x2: x2, y2: yBodyTop, text: `${W}`, side: 'top', level: 1 },
      { x1: x2, y1: 0, x2: x3, y2: 0, text: `${L} mm`, side: 'top', level: 1 },
      { x1: x3, y1: yBodyTop, x2: x4, y2: yBodyTop, text: `${W}`, side: 'top', level: 1 },
      { x1: x4, y1: yBodyTop, x2: x5, y2: yBodyTop, text: `${L} mm`, side: 'top', level: 1 },
      { x1: 0, y1: 0, x2: sheetWidthMm, y2: 0, text: `FLAT SHEET WIDTH: ${sheetWidthMm} mm`, side: 'top', level: 2 },
      { x1: x5, y1: yBodyTop - W, x2: x5, y2: yBodyTop, text: `W=${W}`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyTop, x2: x5, y2: yBodyBot, text: `H=${H} mm`, side: 'right', level: 1 },
      { x1: x5, y1: yBodyBot, x2: x5, y2: yBodyBot + W, text: `W=${W}`, side: 'right', level: 1 },
      { x1: sheetWidthMm, y1: 0, x2: sheetWidthMm, y2: sheetHeightMm, text: `FLAT HEIGHT: ${sheetHeightMm} mm`, side: 'right', level: 2 }
    );

    extraSpecs.push(
      { label: 'Top & Reverse Tuck', value: `${W} + ${tuckH} mm` },
      { label: 'Anti-Splay Dust Flaps', value: `${dustH} mm` }
    );
  } else {
    // RIGID BOXES: Two-Piece Telescoping Lid + Base Tray Chipboard Templates + 18mm Paper Wrap Margin
    const wrapTurn = 18;
    bleed = wrapTurn;
    const wall = Math.max(caliper.thicknessMm, 2.0);
    const lidClearance = Math.round(wall * 2 + 2); // +6mm for 2mm greyboard + sliding fit
    const lidL = L + lidClearance;
    const lidW = W + lidClearance;
    const lidH = clampMm(Math.round(Math.min(H * 0.44, 46)), 24, 46);

    const baseFlatW = L + 2 * H;
    const baseFlatH = W + 2 * H;
    const lidFlatW = lidL + 2 * lidH;
    const lidFlatH = lidW + 2 * lidH;

    const gap = Math.max(48, wrapTurn * 2 + 24);
    const placeSideBySide = baseFlatW + lidFlatW + gap <= 1150;

    // Place Base Tray at (baseOx, baseOy) and Outer Lid at (lidOx, lidOy)
    const baseOx = 0;
    const baseOy = placeSideBySide ? Math.max(0, Math.round((lidFlatH - baseFlatH) / 2)) : lidFlatH + gap;
    const lidOx = placeSideBySide ? baseFlatW + gap : Math.round((baseFlatW - lidFlatW) / 2);
    const lidOy = placeSideBySide ? Math.max(0, Math.round((baseFlatH - lidFlatH) / 2)) : 0;

    sheetWidthMm = placeSideBySide ? lidOx + lidFlatW : Math.max(baseFlatW, lidOx + lidFlatW);
    sheetHeightMm = placeSideBySide ? Math.max(baseFlatH, lidFlatH) : baseOy + baseFlatH;

    const addCrucifixBoard = (
      ox: number,
      oy: number,
      cL: number,
      cW: number,
      cH: number,
      title: string
    ) => {
      const fW = cL + 2 * cH;
      const fH = cW + 2 * cH;
      // Chipboard notched cross cut path
      outerCutPaths.push(
        [
          `M ${ox + cH} ${oy}`,
          `L ${ox + cH + cL} ${oy}`,
          `L ${ox + cH + cL} ${oy + cH}`,
          `L ${ox + fW} ${oy + cH}`,
          `L ${ox + fW} ${oy + cH + cW}`,
          `L ${ox + cH + cL} ${oy + cH + cW}`,
          `L ${ox + cH + cL} ${oy + fH}`,
          `L ${ox + cH} ${oy + fH}`,
          `L ${ox + cH} ${oy + cH + cW}`,
          `L ${ox} ${oy + cH + cW}`,
          `L ${ox} ${oy + cH}`,
          `L ${ox + cH} ${oy + cH}`,
          'Z',
        ].join(' ')
      );

      // 18mm Paper Wrap Turn-In Bleed Frame
      bleedPaths.push(
        roundedRectPath(ox - wrapTurn, oy - wrapTurn, fW + wrapTurn * 2, fH + wrapTurn * 2, 4)
      );

      // 4 V-Groove Fold Creases + Corner Miters
      creaseLines.push(
        { x1: ox + cH, y1: oy + cH, x2: ox + cH + cL, y2: oy + cH },
        { x1: ox + cH, y1: oy + cH + cW, x2: ox + cH + cL, y2: oy + cH + cW },
        { x1: ox + cH, y1: oy + cH, x2: ox + cH, y2: oy + cH + cW },
        { x1: ox + cH + cL, y1: oy + cH, x2: ox + cH + cL, y2: oy + cH + cW },
        { x1: ox - wrapTurn, y1: oy + cH, x2: ox + cH, y2: oy + cH, kind: 'miter' },
        { x1: ox + cH + cL, y1: oy + cH, x2: ox + fW + wrapTurn, y2: oy + cH, kind: 'miter' }
      );

      panelLabels.push(
        { x: ox + fW / 2, y: oy + fH / 2, title, subtitle: `${cL} × ${cW} mm` },
        { x: ox + fW / 2, y: oy + cH / 2, title: `WALL`, subtitle: `${cH}mm` },
        { x: ox + fW / 2, y: oy + fH - cH / 2, title: `WALL`, subtitle: `${cH}mm` }
      );
    };

    addCrucifixBoard(baseOx, baseOy, L, W, H, 'BASE CAVITY');
    addCrucifixBoard(lidOx, lidOy, lidL, lidW, lidH, 'OUTER LID');

    dimensionLines.push(
      { x1: baseOx, y1: baseOy + baseFlatH, x2: baseOx + L + 2 * H, y2: baseOy + baseFlatH, text: `BASE BLANK: ${baseFlatW}×${baseFlatH} mm`, side: 'bottom', level: 1 },
      { x1: lidOx, y1: lidOy, x2: lidOx + lidFlatW, y2: lidOy, text: `LID BLANK: ${lidFlatW}×${lidFlatH} mm`, side: 'top', level: 1 },
      { x1: 0, y1: 0, x2: sheetWidthMm, y2: 0, text: `TOTAL LAYOUT SPAN: ${sheetWidthMm} mm`, side: 'top', level: 2 },
      { x1: sheetWidthMm, y1: 0, x2: sheetWidthMm, y2: sheetHeightMm, text: `LAYOUT HEIGHT: ${sheetHeightMm} mm`, side: 'right', level: 2 }
    );

    extraSpecs.push(
      { label: 'Outer Lid Size', value: `${lidL} × ${lidW} × ${lidH} mm` },
      { label: 'Paper Wrap Margin', value: `+${wrapTurn} mm turn-in` }
    );
  }

  return {
    categoryId: params.categoryId,
    categoryLabel: catMeta.label,
    structureName: catMeta.structureName,
    ecmaCode: catMeta.ecmaCode,
    l: L,
    w: W,
    h: H,
    caliper,
    sheetWidthMm,
    sheetHeightMm,
    bleedWidthMm: sheetWidthMm + bleed * 2,
    bleedHeightMm: sheetHeightMm + bleed * 2,
    outerCutPaths,
    bleedPaths,
    creaseLines,
    specialCutouts,
    panelLabels,
    dimensionLines,
    specsSummary: [
      { label: 'Inner Size (L×W×H)', value: `${L} × ${W} × ${H} mm` },
      { label: 'Size in Inches', value: `${(L / 25.4).toFixed(2)}" × ${(W / 25.4).toFixed(2)}" × ${(H / 25.4).toFixed(2)}"` },
      { label: 'Flat Die Sheet Size', value: `${sheetWidthMm} × ${sheetHeightMm} mm` },
      { label: 'With Print Bleed', value: `${sheetWidthMm + bleed * 2} × ${sheetHeightMm + bleed * 2} mm` },
      { label: 'Board Caliper', value: `${caliper.thicknessMm} mm (${caliper.label.split(' (')[0]})` },
      ...extraSpecs,
    ],
    engineeringNotes: catMeta.engineeringNotes,
    splitSheetWarning,
  };
}
