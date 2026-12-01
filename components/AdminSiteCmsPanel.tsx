'use client';

import React, { useEffect, useState } from 'react';
import {
  CustomShowcaseCard,
  DEFAULT_HERO_CARDS,
  DEFAULT_SITE_CMS,
  HeroCardOverride,
  ShowcaseCardPlacement,
  SiteCmsData,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
  persistSiteCms,
  uploadAdminMediaFile,
} from '@/lib/homepageCms';
import { PACKAGING_PRODUCTS } from '@/data/categories';
import {
  ImagePlus,
  LayoutGrid,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Edit,
  Eye,
  EyeOff,
  Layers,
  Factory,
  X,
} from 'lucide-react';

interface AdminSiteCmsPanelProps {
  onToast: (msg: string) => void;
}

const PLACEMENT_LABELS: Record<ShowcaseCardPlacement, string> = {
  'homepage-featured': 'Homepage Featured Cards Section',
  'originals-showcase': 'EP Originals Product Showcase',
  'industry-showcase': '23 Industry Reference Grid',
};

const QUICK_SAMPLE_IMAGES = [
  { label: 'Hero Gable PNG', url: '/images/unboxing/box-gable.png' },
  { label: 'Hero Rigid PNG', url: '/images/unboxing/box-rigid.png' },
  { label: 'Hero Hex PNG', url: '/images/unboxing/box-hexagonal.png' },
  { label: 'Hero Sweet Gift PNG', url: '/images/unboxing/box-sleeve.png?v=2' },
  { label: 'Bakery Window', url: '/products/ep/bakery-1.jpg' },
  { label: 'Luxury Rigid', url: '/products/ep/rigid-1.jpg' },
  { label: 'Carry Bag', url: '/products/ep/carry-bag-3.jpg' },
  { label: 'Electronics', url: '/products/ep/electric-1.jpg' },
  { label: 'Hanger Box', url: '/products/ep/hanger-1.jpg' },
  { label: 'Pharma Box', url: '/products/ep/medicine-3.jpg' },
];

export default function AdminSiteCmsPanel({ onToast }: AdminSiteCmsPanelProps) {
  const [cms, setCms] = useState<SiteCmsData>(DEFAULT_SITE_CMS);
  const [subTab, setSubTab] = useState<'cards' | 'hero' | 'sections'>('cards');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingKey, setIsUploadingKey] = useState<string | null>(null);

  // Add/Edit Custom Card Modal
  const [showCardModal, setShowCardModal] = useState(false);
  const [editingCard, setEditingCard] = useState<CustomShowcaseCard | null>(null);
  const [isNewCard, setIsNewCard] = useState(true);

  useEffect(() => {
    setCms(getCachedSiteCms());
    void fetchAndSyncSiteCms().then((loaded) => setCms(loaded));
  }, []);

  const handleSaveAll = async (nextCms: SiteCmsData, message = 'Homepage changes saved live!') => {
    setIsSaving(true);
    setCms(nextCms);
    const res = await persistSiteCms(nextCms);
    setIsSaving(false);
    onToast(
      res.persistedTo === 'server+local'
        ? `${message} (Saved to server & browser)`
        : `${message} (Saved locally in browser preview)`
    );
  };

  const openNewCardModal = (placement: ShowcaseCardPlacement = 'homepage-featured') => {
    setIsNewCard(true);
    setEditingCard({
      id: `card-${Date.now()}`,
      title: '',
      subtitle: '',
      badge: 'Featured Run',
      category: 'bakery-boxes',
      placement,
      image: '/products/ep/bakery-1.jpg',
      moq: 250,
      leadTime: '5-7 Business Days',
      dimensions: '220mm × 160mm × 85mm',
      orderProductId: 'bakery-gable-carry-box',
      ctaLabel: 'Order Box',
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setShowCardModal(true);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard || !editingCard.title.trim()) return;
    const updatedCards = isNewCard
      ? [editingCard, ...cms.customCards]
      : cms.customCards.map((c) => (c.id === editingCard.id ? editingCard : c));
    const nextCms = { ...cms, customCards: updatedCards };
    setShowCardModal(false);
    setEditingCard(null);
    await handleSaveAll(nextCms, `Card "${editingCard.title}" published to storefront!`);
  };

  const handleToggleCardActive = async (cardId: string) => {
    const updatedCards = cms.customCards.map((c) =>
      c.id === cardId ? { ...c, active: !c.active } : c
    );
    await handleSaveAll({ ...cms, customCards: updatedCards }, 'Card visibility updated');
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Remove this showcase card?')) return;
    const updatedCards = cms.customCards.filter((c) => c.id !== cardId);
    await handleSaveAll({ ...cms, customCards: updatedCards }, 'Showcase card deleted');
  };

  const handleHeroFieldChange = (
    idx: number,
    field: keyof HeroCardOverride,
    value: string
  ) => {
    const nextHero = cms.heroCards.map((h, i) => (i === idx ? { ...h, [field]: value } : h));
    setCms({ ...cms, heroCards: nextHero });
  };

  const handleResetHeroCard = async (idx: number) => {
    const def = DEFAULT_HERO_CARDS[idx];
    const nextHero = cms.heroCards.map((h, i) => (i === idx ? def : h));
    await handleSaveAll({ ...cms, heroCards: nextHero }, `Hero card "${def.name}" reset to default`);
  };

  const handleUploadHeroPic = async (idx: number, file: File) => {
    setIsUploadingKey(`hero-${idx}`);
    try {
      const uploaded = await uploadAdminMediaFile(file, true);
      const nextHero = cms.heroCards.map((h, i) =>
        i === idx ? { ...h, img: uploaded.url } : h
      );
      await handleSaveAll({ ...cms, heroCards: nextHero }, 'Hero box picture updated!');
    } finally {
      setIsUploadingKey(null);
    }
  };

  const handleUploadCustomCardPic = async (file: File) => {
    if (!editingCard) return;
    setIsUploadingKey('modal-card');
    try {
      const uploaded = await uploadAdminMediaFile(file, false);
      setEditingCard({ ...editingCard, image: uploaded.url });
      onToast('Photo attached! Click "Publish Card" to save.');
    } finally {
      setIsUploadingKey(null);
    }
  };

  const handleUploadSectionPic = async (
    field: 'showcaseBannerImage' | 'aboutSectionImage',
    file: File
  ) => {
    setIsUploadingKey(field);
    try {
      const uploaded = await uploadAdminMediaFile(file, false);
      const nextCms: SiteCmsData = {
        ...cms,
        sectionMedia: {
          ...cms.sectionMedia,
          [field]: uploaded.url,
        },
      };
      await handleSaveAll(nextCms, 'Section photo saved & live!');
    } finally {
      setIsUploadingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
            Homepage Cards, Hero Boxes &amp; Section Pics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Naye showcase cards banayein, Hero ke 4 box cards ki pics/text change karein, aur homepage sections par custom photos lagayein.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewCardModal('homepage-featured')}
          className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-xs self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>Create New Showcase Card</span>
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {[
          {
            id: 'cards' as const,
            label: `Showcase Cards (${cms.customCards.length})`,
            icon: LayoutGrid,
          },
          {
            id: 'hero' as const,
            label: 'Hero 4 Box Cards & Pics',
            icon: Sparkles,
          },
          {
            id: 'sections' as const,
            label: 'Other Sections Banners & Pics',
            icon: Factory,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                active
                  ? 'bg-[#011C6B] text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-[#EFF6FF] text-slate-700 hover:text-[#011C6B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* SUBTAB 1: CUSTOM SHOWCASE CARDS BUILDER                           */}
      {/* ================================================================= */}
      {subTab === 'cards' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#011C6B]">
            <div>
              <p className="font-bold">3 Sections Mein Custom Cards Lagayein:</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Aap yahan se card banate waqt choose kar sakte hain ke card <strong>Featured Highlights Section</strong> mein dikhe, <strong>EP Originals Showcase</strong> mein, ya <strong>23 Industry Grid</strong> mein!
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openNewCardModal('homepage-featured')}
                className="px-3 py-1.5 rounded-lg bg-[#011C6B] text-white font-bold text-[11px] whitespace-nowrap cursor-pointer"
              >
                + Featured Card
              </button>
              <button
                type="button"
                onClick={() => openNewCardModal('originals-showcase')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#93C5FD] text-[#0058D4] font-bold text-[11px] whitespace-nowrap cursor-pointer"
              >
                + Originals Card
              </button>
              <button
                type="button"
                onClick={() => openNewCardModal('industry-showcase')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#93C5FD] text-[#0058D4] font-bold text-[11px] whitespace-nowrap cursor-pointer"
              >
                + Industry Card
              </button>
            </div>
          </div>

          {cms.customCards.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <ImagePlus className="w-8 h-8 text-[#0058D4] mx-auto" />
              <div>
                <h3 className="text-sm font-extrabold text-[#041238]">
                  Abhi Tak Koi Custom Showcase Card Add Nahi Hua
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Apne computer se box ki photo upload karein, title aur mm size likhein, aur aik click mein Homepage Featured Cards ya Showcase Grid mein add karein.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openNewCardModal('homepage-featured')}
                className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Card</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cms.customCards.map((card) => (
                <div
                  key={card.id}
                  className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col justify-between transition ${
                    card.active ? 'border-slate-200' : 'border-slate-200 opacity-65'
                  }`}
                >
                  <div>
                    <div className="relative h-44 bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 text-[#011C6B] border border-slate-200 text-[10px] font-bold">
                        {PLACEMENT_LABELS[card.placement]}
                      </span>
                      <span
                        className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          card.active
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-700 text-white'
                        }`}
                      >
                        {card.active ? 'LIVE' : 'HIDDEN'}
                      </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-[#0058D4] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
                          {card.category}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          MOQ {card.moq}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#041238] line-clamp-1">
                        {card.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCardActive(card.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#041238] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {card.active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Show</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewCard(false);
                          setEditingCard({ ...card });
                          setShowCardModal(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-slate-200 text-xs font-bold text-[#011C6B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCard(card.id)}
                        className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 2: HERO 4 SIGNATURE BOX CARDS & PICS                       */}
      {/* ================================================================= */}
      {subTab === 'hero' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-[#011C6B]">
              <p className="font-bold">Hero Section 4 Box Showcase &amp; Landed Cards</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Hero ka design aur animation bilkul same rahegi — sirf in 4 boxes ki PNG photos, card headings, pills aur CTA text aap yahan se change kar sakte hain.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSaveAll(cms, 'Hero box cards updated!')}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Hero Changes'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cms.heroCards.map((card, idx) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-[#041238] border border-slate-200 p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.img}
                        alt={card.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#0058D4] uppercase">
                        HERO SLOT #{idx + 1} ({card.id})
                      </span>
                      <h4 className="text-sm font-extrabold text-[#041238]">{card.name}</h4>
                      <label className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0058D4] hover:underline cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>
                          {isUploadingKey === `hero-${idx}` ? 'Uploading...' : 'Change Box Photo (PNG/JPG)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUploadHeroPic(idx, f);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleResetHeroCard(idx)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title="Reset this slot to default"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Card Title
                    </label>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(e) => handleHeroFieldChange(idx, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#041238] font-semibold focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Top Spec Pill
                    </label>
                    <input
                      type="text"
                      value={card.specPill}
                      onChange={(e) => handleHeroFieldChange(idx, 'specPill', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Short Description (2 lines max)
                  </label>
                  <input
                    type="text"
                    value={card.desc}
                    onChange={(e) => handleHeroFieldChange(idx, 'desc', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Button CTA Text
                    </label>
                    <input
                      type="text"
                      value={card.ctaText}
                      onChange={(e) => handleHeroFieldChange(idx, 'ctaText', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Image Path / URL
                    </label>
                    <input
                      type="text"
                      value={card.img}
                      onChange={(e) => handleHeroFieldChange(idx, 'img', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#041238] font-mono text-[11px] focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 3: OTHER HOMEPAGE SECTIONS PICS & BANNERS                  */}
      {/* ================================================================= */}
      {subTab === 'sections' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1: Featured Showcase Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#041238]">
                  Homepage Showcase Spotlight Banner
                </h3>
                <p className="text-[11px] text-slate-500">
                  Promo photo aur banner headline add karein jo Showcase ke upar show ho.
                </p>
              </div>
              <Layers className="w-4 h-4 text-[#0058D4]" />
            </div>

            {cms.sectionMedia.showcaseBannerImage ? (
              <div className="relative h-44 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cms.sectionMedia.showcaseBannerImage}
                  alt="Showcase Banner Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleSaveAll(
                      {
                        ...cms,
                        sectionMedia: { ...cms.sectionMedia, showcaseBannerImage: '' },
                      },
                      'Banner image removed'
                    )
                  }
                  className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-white/95 text-rose-600 border border-rose-200 text-[10px] font-bold cursor-pointer"
                >
                  Remove Banner
                </button>
              </div>
            ) : (
              <div className="h-32 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-xs text-slate-500 gap-2">
                <span>No Banner Photo Set (Hidden on Homepage)</span>
                <label className="px-3 py-1.5 rounded-lg bg-[#011C6B] text-white font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {isUploadingKey === 'showcaseBannerImage' ? 'Uploading...' : 'Upload Banner Pic'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadSectionPic('showcaseBannerImage', f);
                    }}
                  />
                </label>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Banner Heading
                </label>
                <input
                  type="text"
                  value={cms.sectionMedia.showcaseBannerTitle || ''}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      sectionMedia: { ...cms.sectionMedia, showcaseBannerTitle: e.target.value },
                    })
                  }
                  placeholder="e.g. Wholesale Festive & Bakery Boxes Launch"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Banner Subtitle
                </label>
                <textarea
                  rows={2}
                  value={cms.sectionMedia.showcaseBannerSubtitle || ''}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      sectionMedia: {
                        ...cms.sectionMedia,
                        showcaseBannerSubtitle: e.target.value,
                      },
                    })
                  }
                  placeholder="Short description..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSaveAll(cms, 'Showcase banner updated!')}
                className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Banner Settings</span>
              </button>
            </div>
          </div>

          {/* Card 2: About / Factory Heritage Photo */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#041238]">
                  About Us &amp; Factory Floor Picture
                </h3>
                <p className="text-[11px] text-slate-500">
                  About Section (&quot;Who We Are&quot;) ke andar factory press ya team ki real photo lagayein.
                </p>
              </div>
              <Factory className="w-4 h-4 text-[#0058D4]" />
            </div>

            {cms.sectionMedia.aboutSectionImage ? (
              <div className="relative h-44 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cms.sectionMedia.aboutSectionImage}
                  alt="About Factory Floor Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleSaveAll(
                      {
                        ...cms,
                        sectionMedia: { ...cms.sectionMedia, aboutSectionImage: '' },
                      },
                      'Factory photo removed'
                    )
                  }
                  className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-white/95 text-rose-600 border border-rose-200 text-[10px] font-bold cursor-pointer"
                >
                  Remove Photo
                </button>
              </div>
            ) : (
              <div className="h-32 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-xs text-slate-500 gap-2">
                <span>No Factory Photo Attached Yet</span>
                <label className="px-3 py-1.5 rounded-lg bg-[#011C6B] text-white font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {isUploadingKey === 'aboutSectionImage' ? 'Uploading...' : 'Upload Factory Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadSectionPic('aboutSectionImage', f);
                    }}
                  />
                </label>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Photo Caption
                </label>
                <input
                  type="text"
                  value={cms.sectionMedia.aboutSectionCaption || ''}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      sectionMedia: { ...cms.sectionMedia, aboutSectionCaption: e.target.value },
                    })
                  }
                  placeholder="Executive Packs Lahore Manufacturing Floor..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSaveAll(cms, 'About section photo saved!')}
                className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Factory Media</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: CREATE / EDIT CUSTOM SHOWCASE CARD                         */}
      {/* ================================================================= */}
      {showCardModal && editingCard && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 text-slate-900 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#0058D4] uppercase tracking-wider block">
                  Homepage Showcase Card Builder
                </span>
                <h3 className="text-base font-extrabold text-[#041238]">
                  {isNewCard ? 'Create New Showcase Card & Photo' : `Edit: ${editingCard.title}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Show Card In Section
                  </label>
                  <select
                    value={editingCard.placement}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        placement: e.target.value as ShowcaseCardPlacement,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] font-semibold focus:outline-none focus:border-[#0058D4]"
                  >
                    <option value="homepage-featured">Homepage Featured Cards Section</option>
                    <option value="originals-showcase">EP Originals Showcase Grid</option>
                    <option value="industry-showcase">23 Industry Reference Grid</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Category / Industry Tag
                  </label>
                  <input
                    type="text"
                    value={editingCard.category}
                    onChange={(e) => setEditingCard({ ...editingCard, category: e.target.value })}
                    placeholder="e.g. bakery-boxes, apparel, gift"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] font-semibold focus:outline-none focus:border-[#0058D4]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Card Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCard.title}
                    onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
                    placeholder="e.g. Custom Eid Gold Foil Gift Box"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] font-bold focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Top Badge Label
                  </label>
                  <input
                    type="text"
                    value={editingCard.badge}
                    onChange={(e) => setEditingCard({ ...editingCard, badge: e.target.value })}
                    placeholder="e.g. Featured, New Style, Hot"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCard.subtitle}
                  onChange={(e) => setEditingCard({ ...editingCard, subtitle: e.target.value })}
                  placeholder="Short packaging description & highlights..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Box Size (mm)
                  </label>
                  <input
                    type="text"
                    value={editingCard.dimensions}
                    onChange={(e) => setEditingCard({ ...editingCard, dimensions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">MOQ (pcs)</label>
                  <input
                    type="number"
                    value={editingCard.moq}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, moq: parseInt(e.target.value) || 50 })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Order Product Link
                  </label>
                  <select
                    value={editingCard.orderProductId}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, orderProductId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[#041238] focus:outline-none focus:border-[#0058D4]"
                  >
                    {PACKAGING_PRODUCTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Photo Picker & Computer Upload */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#041238]">
                    Card Picture (Upload from PC or Pick Existing)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold text-[11px] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {isUploadingKey === 'modal-card' ? 'Uploading...' : 'Upload Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadCustomCardPic(f);
                      }}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={editingCard.image}
                      alt="Card preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={editingCard.image}
                    onChange={(e) => setEditingCard({ ...editingCard, image: e.target.value })}
                    placeholder="Image URL or /uploads/..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[#041238] font-mono text-[11px] focus:outline-none focus:border-[#0058D4]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SAMPLE_IMAGES.map((sample) => (
                    <button
                      key={sample.url}
                      type="button"
                      onClick={() => setEditingCard({ ...editingCard, image: sample.url })}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold border cursor-pointer ${
                        editingCard.image === sample.url
                          ? 'bg-[#EFF6FF] border-[#0058D4] text-[#011C6B]'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCardModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold shadow-xs cursor-pointer"
                >
                  {isNewCard ? 'Publish Card Live' : 'Save Card Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
