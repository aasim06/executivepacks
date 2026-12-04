export interface HeroCardOverride {
  id: 'gable-box' | 'rigid-box' | 'hexagon-box' | 'sleeve-box';
  name: string;
  desc: string;
  specPill: string;
  ctaText: string;
  img: string;
  orderProductId: string;
  categoryHref: string;
}

export type ShowcaseCardPlacement =
  | 'homepage-featured'
  | 'originals-showcase'
  | 'industry-showcase';

export interface CustomShowcaseCard {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  category: string;
  placement: ShowcaseCardPlacement;
  image: string;
  moq: number;
  leadTime: string;
  dimensions: string;
  orderProductId: string;
  ctaLabel: string;
  active: boolean;
  createdAt: string;
}

export interface SectionMediaOverride {
  showcaseBannerTitle?: string;
  showcaseBannerSubtitle?: string;
  showcaseBannerImage?: string;
  aboutSectionImage?: string;
  aboutSectionCaption?: string;
}

export interface SiteCmsData {
  heroCards: HeroCardOverride[];
  customCards: CustomShowcaseCard[];
  sectionMedia: SectionMediaOverride;
  updatedAt: string;
}

export const DEFAULT_HERO_CARDS: HeroCardOverride[] = [
  {
    id: 'gable-box',
    name: 'Gift Gable Box',
    desc: 'Handle-top eco kraft carrier with satin ribbon for bakery & gifting.',
    specPill: 'FSC Kraft • Handle Top',
    ctaText: 'Order Gable Boxes',
    img: '/images/unboxing/box-gable.png',
    orderProductId: 'bakery-gable-carry-box',
    categoryHref: '/bakery-boxes',
  },
  {
    id: 'rigid-box',
    name: 'Rigid Box',
    desc: 'Heavy 1200 GSM greyboard rigid box with metallic gold foil finishing.',
    specPill: '1200 GSM • Gold Foil',
    ctaText: 'Order Rigid Boxes',
    img: '/images/unboxing/box-rigid-teal.png',
    orderProductId: 'rigid-magnetic-flip-box',
    categoryHref: '/rigid-boxes',
  },
  {
    id: 'hexagon-box',
    name: 'Hexagon Rigid Box',
    desc: 'Distinctive 6-sided lid & tray setup box with custom brand printing.',
    specPill: 'Rigid Setup • Die-Cut',
    ctaText: 'Order Hexagon Boxes',
    img: '/images/unboxing/box-hexagonal.png',
    orderProductId: 'rigid-magnetic-flip-box',
    categoryHref: '/rigid-boxes',
  },
  {
    id: 'sleeve-box',
    name: 'Sweet Box',
    desc: 'Luxury rigid sweet & mithai gift box with satin bow and divided tray.',
    specPill: 'Divided Tray • Gold Foil',
    ctaText: 'Order Sweet Boxes',
    img: '/images/unboxing/box-sweet.png',
    orderProductId: 'rigid-two-piece-box',
    categoryHref: '/gift-boxes',
  },
];

export const DEFAULT_SITE_CMS: SiteCmsData = {
  heroCards: DEFAULT_HERO_CARDS,
  customCards: [],
  sectionMedia: {
    showcaseBannerTitle: '',
    showcaseBannerSubtitle: '',
    showcaseBannerImage: '',
    aboutSectionImage: '',
    aboutSectionCaption: 'Executive Packs Lahore Manufacturing Floor — Heidelberg Presses & CAD Die Cutting',
  },
  updatedAt: '',
};

export const SITE_CMS_STORAGE_KEY = 'executive_site_cms_v1';
export const SITE_CMS_EVENT = 'executive_site_cms_updated';

export function getCachedSiteCms(): SiteCmsData {
  if (typeof window === 'undefined') return DEFAULT_SITE_CMS;
  try {
    const raw = localStorage.getItem(SITE_CMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteCmsData>;
      return normalizeSiteCms(parsed);
    }
  } catch (err) {
    console.error('Failed to read local site CMS:', err);
  }
  return DEFAULT_SITE_CMS;
}

export function normalizeSiteCms(raw?: Partial<SiteCmsData> | null): SiteCmsData {
  const legacyRigidImgs = new Set([
    '/images/unboxing/box-rigid.png',
    '/images/unboxing/box-rigid-cube.png',
  ]);
  const legacySleeveImgs = new Set([
    '/images/unboxing/box-sleeve.png',
    '/images/unboxing/box-sleeve.png?v=2',
    '/images/unboxing/box-drawer-handle.png',
  ]);
  const legacySleeveNames = new Set(['Sleeve Drawer Box', 'Sweet Gift Box']);

  const heroCards = DEFAULT_HERO_CARDS.map((def) => {
    const ov = raw?.heroCards?.find((h) => h.id === def.id);
    if (!ov) return def;

    if (def.id === 'rigid-box') {
      const isLegacyImg = !ov.img?.trim() || legacyRigidImgs.has(ov.img.trim());
      const nextName =
        !ov.name?.trim() || ov.name === 'Rigid Cube Box' ? def.name : ov.name;
      const nextDesc =
        !ov.desc?.trim() ||
        ov.desc === 'Heavy 1200 GSM greyboard cube with metallic gold foil finishing.'
          ? def.desc
          : ov.desc;
      return {
        ...def,
        ...ov,
        name: nextName,
        desc: nextDesc,
        img: isLegacyImg ? def.img : ov.img,
        specPill: ov.specPill && ov.specPill.trim() ? ov.specPill : def.specPill,
        ctaText: ov.ctaText && ov.ctaText.trim() ? ov.ctaText : def.ctaText,
      };
    }

    if (def.id === 'sleeve-box') {
      const isLegacyImg = !ov.img?.trim() || legacySleeveImgs.has(ov.img.trim());
      const isLegacyText = !ov.name?.trim() || legacySleeveNames.has(ov.name.trim());
      if (isLegacyText) {
        return {
          ...def,
          img: isLegacyImg ? def.img : ov.img,
        };
      }
      return {
        ...def,
        ...ov,
        img: isLegacyImg ? def.img : ov.img,
        name: ov.name.trim(),
        desc: ov.desc && ov.desc.trim() ? ov.desc : def.desc,
        specPill: ov.specPill && ov.specPill.trim() ? ov.specPill : def.specPill,
        ctaText: ov.ctaText && ov.ctaText.trim() ? ov.ctaText : def.ctaText,
      };
    }

    return {
      ...def,
      ...ov,
      img: ov.img && ov.img.trim() ? ov.img : def.img,
      name: ov.name && ov.name.trim() ? ov.name : def.name,
      desc: ov.desc && ov.desc.trim() ? ov.desc : def.desc,
      specPill: ov.specPill && ov.specPill.trim() ? ov.specPill : def.specPill,
      ctaText: ov.ctaText && ov.ctaText.trim() ? ov.ctaText : def.ctaText,
    };
  });

  const customCards = Array.isArray(raw?.customCards) ? raw.customCards : [];
  const sectionMedia: SectionMediaOverride = {
    ...DEFAULT_SITE_CMS.sectionMedia,
    ...(raw?.sectionMedia || {}),
  };

  return {
    heroCards,
    customCards,
    sectionMedia,
    updatedAt: raw?.updatedAt || '',
  };
}

let inflightCmsSync: Promise<SiteCmsData> | null = null;
let lastCmsSyncAt = 0;

export async function fetchAndSyncSiteCms(force = false): Promise<SiteCmsData> {
  const local = getCachedSiteCms();
  const now = Date.now();
  if (!force && now - lastCmsSyncAt < 4000) {
    return local;
  }
  if (inflightCmsSync) {
    return inflightCmsSync;
  }

  inflightCmsSync = (async () => {
    try {
      const res = await fetch('/api/site-cms', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        lastCmsSyncAt = Date.now();
        if (json?.content) {
          const merged = normalizeSiteCms(json.content);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(SITE_CMS_STORAGE_KEY, JSON.stringify(merged));
            } catch {
              // ignore quota issues
            }
          }
          return merged;
        }
      }
    } catch {
      // offline or static build fallback
    } finally {
      inflightCmsSync = null;
    }
    return local;
  })();

  return inflightCmsSync;
}

export async function persistSiteCms(data: SiteCmsData): Promise<{ ok: boolean; persistedTo: 'server+local' | 'local-only' }> {
  lastCmsSyncAt = Date.now();
  const payload: SiteCmsData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SITE_CMS_STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new Event(SITE_CMS_EVENT));
    } catch (err) {
      console.error('localStorage save warning:', err);
    }
  }

  try {
    const res = await fetch('/api/site-cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save-cms', content: payload }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.storage === 'server') {
        return { ok: true, persistedTo: 'server+local' };
      }
    }
  } catch {
    // offline / serverless fallback
  }

  return { ok: true, persistedTo: 'local-only' };
}

/**
 * Compresses image on client before upload so large camera photos fit cleanly
 * both on local disk and browser localStorage fallback. Preserves PNG alpha when requested.
 */
export async function compressAdminImage(file: File, preserveAlpha = false, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const srcUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(srcUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(srcUrl);
          return;
        }
        const isPng = preserveAlpha || file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
        if (!isPng) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          const out = isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.86);
          resolve(out);
        } catch {
          resolve(srcUrl);
        }
      };
      img.src = srcUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadAdminMediaFile(
  file: File,
  preserveAlpha = false
): Promise<{ url: string; storage: 'server' | 'inline-fallback' }> {
  const dataUrl = await compressAdminImage(file, preserveAlpha);
  try {
    const res = await fetch('/api/site-cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'upload-image',
        filename: file.name,
        dataUrl,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.url) {
        return {
          url: String(json.url),
          storage: json.storage === 'server' ? 'server' : 'inline-fallback',
        };
      }
    }
  } catch {
    // offline or serverless fallback
  }
  return { url: dataUrl, storage: 'inline-fallback' };
}
