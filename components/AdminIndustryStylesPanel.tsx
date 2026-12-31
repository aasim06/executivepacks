'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  INDUSTRY_CATEGORIES_LIST,
  INDUSTRY_STYLE_ITEMS,
  IndustryStyleItem,
} from '@/data/industryCatalog';
import {
  DEFAULT_SITE_CMS,
  SITE_CMS_EVENT,
  SiteCmsData,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
  normalizeIndustryCategory,
  persistSiteCms,
  resolveIndustryStyleItems,
  uploadAdminMediaFile,
} from '@/lib/homepageCms';
import {
  Edit,
  ExternalLink,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface AdminIndustryStylesPanelProps {
  onToast: (msg: string) => void;
}

const FALLBACK_IMAGE = '/products/ep/hanger-1.jpg';
const PAGE_BATCH = 24;

export default function AdminIndustryStylesPanel({ onToast }: AdminIndustryStylesPanelProps) {
  const [cms, setCms] = useState<SiteCmsData>(DEFAULT_SITE_CMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_BATCH);

  const [showModal, setShowModal] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingItem, setEditingItem] = useState<IndustryStyleItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const sync = () => setCms(getCachedSiteCms());
    sync();
    void fetchAndSyncSiteCms().then((loaded) => setCms(loaded));
    window.addEventListener(SITE_CMS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const allItems = useMemo(() => resolveIndustryStyleItems(cms), [cms]);

  const addedIdSet = useMemo(
    () => new Set((cms.industryAdded || []).map((item) => item.id)),
    [cms.industryAdded]
  );
  const editedIdSet = useMemo(
    () => new Set(Object.keys(cms.industryEdited || {})),
    [cms.industryEdited]
  );
  const builtinIdSet = useMemo(
    () => new Set(INDUSTRY_STYLE_ITEMS.map((item) => item.id)),
    []
  );

  const industryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allItems) {
      counts[item.industry] = (counts[item.industry] || 0) + 1;
    }
    return counts;
  }, [allItems]);

  const customCount = useMemo(() => {
    let count = 0;
    for (const item of allItems) {
      if (addedIdSet.has(item.id) || editedIdSet.has(item.id)) count += 1;
    }
    return count;
  }, [allItems, addedIdSet, editedIdSet]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (industryFilter === 'customized') {
        if (!addedIdSet.has(item.id) && !editedIdSet.has(item.id)) return false;
      } else if (industryFilter !== 'all') {
        if (item.industry !== industryFilter) return false;
      }

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.industryLabel.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [allItems, industryFilter, searchQuery, addedIdSet, editedIdSet]);

  const displayedItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const hasCustomChanges =
    (cms.industryAdded?.length || 0) > 0 ||
    Object.keys(cms.industryEdited || {}).length > 0 ||
    (cms.industryDeletedIds?.length || 0) > 0;

  const commitCmsUpdate = async (nextCms: SiteCmsData, toastMessage: string) => {
    setIsSaving(true);
    setCms(nextCms);
    const res = await persistSiteCms(nextCms);
    setIsSaving(false);
    onToast(
      res.persistedTo === 'server+local'
        ? `${toastMessage} (Live on server & browser)`
        : `${toastMessage} (Saved in browser)`
    );
  };

  const openAddModal = () => {
    const defaultCat =
      industryFilter !== 'all' && industryFilter !== 'customized'
        ? INDUSTRY_CATEGORIES_LIST.find((c) => c.id === industryFilter) || INDUSTRY_CATEGORIES_LIST[0]
        : INDUSTRY_CATEGORIES_LIST[0];

    setIsAddingNew(true);
    setEditingItem({
      id: `ind-custom-${Date.now()}`,
      name: '',
      industry: defaultCat.id,
      industryLabel: defaultCat.label,
      image: '/products/industries/bakery-cake-1.jpg',
    });
    setShowModal(true);
  };

  const openEditModal = (item: IndustryStyleItem) => {
    setIsAddingNew(false);
    setEditingItem({ ...item });
    setShowModal(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;

    const normalizedCat = normalizeIndustryCategory(editingItem.industryLabel || editingItem.industry);
    const cleanItem: IndustryStyleItem = {
      id: editingItem.id,
      name: editingItem.name.trim(),
      industry: normalizedCat.id,
      industryLabel: normalizedCat.label,
      image: editingItem.image.trim() || FALLBACK_IMAGE,
    };

    const base = getCachedSiteCms();
    const nextAdded = [...(base.industryAdded || [])];
    const nextEdited = { ...(base.industryEdited || {}) };
    let nextCustomCards = [...(base.customCards || [])];

    if (isAddingNew) {
      nextAdded.unshift(cleanItem);
    } else if (nextAdded.some((item) => item.id === cleanItem.id)) {
      const idx = nextAdded.findIndex((item) => item.id === cleanItem.id);
      if (idx >= 0) nextAdded[idx] = cleanItem;
    } else if (
      nextCustomCards.some((c) => c.id === cleanItem.id && c.placement === 'industry-showcase')
    ) {
      nextCustomCards = nextCustomCards.map((c) =>
        c.id === cleanItem.id
          ? {
              ...c,
              title: cleanItem.name,
              category: cleanItem.industryLabel,
              image: cleanItem.image,
            }
          : c
      );
      delete nextEdited[cleanItem.id];
    } else {
      nextEdited[cleanItem.id] = cleanItem;
    }

    setShowModal(false);
    setEditingItem(null);

    await commitCmsUpdate(
      {
        ...base,
        customCards: nextCustomCards,
        industryAdded: nextAdded,
        industryEdited: nextEdited,
      },
      isAddingNew
        ? `Added "${cleanItem.name}" to Industry Reference Styles.`
        : `Updated "${cleanItem.name}" in Industry Reference Styles.`
    );
  };

  const handleDeleteItem = async (item: IndustryStyleItem) => {
    if (!confirm(`Are you sure you want to remove "${item.name}" from Industry Reference Styles?`)) {
      return;
    }

    const base = getCachedSiteCms();
    const nextAdded = (base.industryAdded || []).filter((x) => x.id !== item.id);
    const nextEdited = { ...(base.industryEdited || {}) };
    delete nextEdited[item.id];
    const nextCustomCards = (base.customCards || []).filter(
      (c) => !(c.id === item.id && c.placement === 'industry-showcase')
    );
    const nextDeleted = new Set(base.industryDeletedIds || []);
    if (builtinIdSet.has(item.id)) {
      nextDeleted.add(item.id);
    }

    await commitCmsUpdate(
      {
        ...base,
        customCards: nextCustomCards,
        industryAdded: nextAdded,
        industryEdited: nextEdited,
        industryDeletedIds: Array.from(nextDeleted),
      },
      `Removed "${item.name}" from Industry Reference Styles.`
    );
  };

  const handleRestoreSingleBuiltin = async (itemId: string) => {
    const base = getCachedSiteCms();
    const nextEdited = { ...(base.industryEdited || {}) };
    delete nextEdited[itemId];
    setShowModal(false);
    setEditingItem(null);
    await commitCmsUpdate(
      {
        ...base,
        industryEdited: nextEdited,
      },
      'Restored original built-in style photo & title.'
    );
  };

  const handleResetAll = async () => {
    if (
      !confirm(
        'Restore all 259 default Industry Packaging Reference Styles? Your custom additions, edits, and deletions in this section will be reset.'
      )
    ) {
      return;
    }
    const base = getCachedSiteCms();
    setIndustryFilter('all');
    setSearchQuery('');
    setVisibleCount(PAGE_BATCH);
    await commitCmsUpdate(
      {
        ...base,
        industryAdded: [],
        industryEdited: {},
        industryDeletedIds: [],
      },
      'All Industry Packaging Reference Styles restored to default.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header matching Packaging Catalog layout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
              Industry Packaging Reference Styles
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE]">
              {allItems.length} Live Styles
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Add, edit, or delete reference photos and titles across all 23 packaging industries on the live homepage.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <a
            href="/#industries-showcase-section"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-white hover:bg-[#EFF6FF] text-[#0058D4] border border-slate-200 hover:border-[#BFDBFE] text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs whitespace-nowrap shrink-0"
          >
            <span>View on Homepage</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>

          {hasCustomChanges && (
            <button
              type="button"
              onClick={handleResetAll}
              disabled={isSaving}
              className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs whitespace-nowrap shrink-0"
              title="Reset custom additions, edits, and deletions back to 259 defaults"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Add New Industry Style</span>
          </button>
        </div>
      </div>

      {/* Search & Industry Filter Controls */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_BATCH);
              }}
              placeholder="Search style name, industry, or ID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#0058D4]"
            />
          </div>

          <select
            value={industryFilter}
            onChange={(e) => {
              setIndustryFilter(e.target.value);
              setVisibleCount(PAGE_BATCH);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#0058D4]"
          >
            <option value="all">All Industries ({allItems.length})</option>
            {customCount > 0 && (
              <option value="customized">Added / Edited Only ({customCount})</option>
            )}
            {INDUSTRY_CATEGORIES_LIST.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label} ({industryCounts[cat.id] || 0})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 shrink-0">
          <span>
            Showing <strong className="text-[#041238]">{displayedItems.length}</strong> of{' '}
            <strong className="text-[#041238]">{filteredItems.length}</strong> matching styles
          </span>
        </div>
      </div>

      {/* Empty Search State */}
      {filteredItems.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
          <p className="text-sm font-bold text-[#041238]">No matching industry styles found</p>
          <p className="text-xs text-slate-500">
            Try clearing your search filter or add a new box style directly.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setIndustryFilter('all');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              Show All Industries
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold transition"
            >
              + Add New Industry Style
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Industry Styles Grid matching Packaging Catalog Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedItems.map((item) => {
              const isAdded = addedIdSet.has(item.id);
              const isEdited = editedIdSet.has(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between group hover:border-[#93C5FD] hover:shadow-md transition shadow-xs"
                >
                  <div>
                    {/* Style Image */}
                    <div className="relative h-44 bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#041238] backdrop-blur-sm border border-slate-200 shadow-xs">
                        {item.industryLabel}
                      </span>
                      {(isAdded || isEdited) && (
                        <span
                          className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs border ${
                            isAdded
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-sky-50 text-[#0058D4] border-sky-200'
                          }`}
                        >
                          {isAdded ? 'Custom Added' : 'Edited'}
                        </span>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-[#041238] text-sm line-clamp-1">{item.name}</h3>
                        <span className="text-[#0058D4] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-md font-bold text-[10px] shrink-0">
                          MOQ 250
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        Custom printed to order {item.industryLabel.toLowerCase()} box shown inside the storefront Industry Reference Styles gallery.
                      </p>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>
                          Industry: <strong className="text-[#041238]">{item.industryLabel}</strong>
                        </span>
                        <span>
                          Lead Time: <strong className="text-[#041238]">5-7 Days</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions (matching Packaging Catalog) */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-slate-400 truncate">ID: {item.id}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] text-xs font-bold text-[#041238] hover:text-[#0058D4] border border-slate-200 transition flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <Edit className="w-3 h-3 text-[#0058D4]" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item)}
                        disabled={isSaving}
                        className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition"
                        title="Delete Industry Style"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {visibleCount < filteredItems.length && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH)}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#EFF6FF] text-[#011C6B] border border-slate-200 hover:border-[#BFDBFE] text-xs font-bold transition shadow-xs"
              >
                Load More ({filteredItems.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredItems.length)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                Show All ({filteredItems.length})
              </button>
            </div>
          )}
        </>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT INDUSTRY REFERENCE STYLE
         ========================================================================= */}
      {showModal && editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 text-slate-900 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-base font-extrabold text-[#041238]">
                {isAddingNew ? 'Add New Industry Reference Style' : `Edit: ${editingItem.name}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingItem(null);
                }}
                className="text-slate-400 hover:text-[#041238]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Box Style Title</label>
                  <input
                    type="text"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    placeholder="e.g. Custom Window Pastry Box"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-[#0058D4]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Industry Category</label>
                  <select
                    value={editingItem.industry}
                    onChange={(e) => {
                      const nextCat = normalizeIndustryCategory(e.target.value);
                      setEditingItem({
                        ...editingItem,
                        industry: nextCat.id,
                        industryLabel: nextCat.label,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-[#0058D4]"
                  >
                    {INDUSTRY_CATEGORIES_LIST.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-700">Style Photo (Upload or Image URL)</label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0058D4] hover:underline cursor-pointer whitespace-nowrap shrink-0">
                    {isUploading ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3 h-3" />
                        <span>Upload from Computer</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !editingItem) return;
                        setIsUploading(true);
                        try {
                          const uploaded = await uploadAdminMediaFile(file, false);
                          setEditingItem({ ...editingItem, image: uploaded.url });
                          onToast('Industry style photo uploaded & attached!');
                        } finally {
                          setIsUploading(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={editingItem.image || FALLBACK_IMAGE}
                      alt={editingItem.name || 'Preview'}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={editingItem.image}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    placeholder="/products/industries/... or uploaded image"
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                    required
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                <div>
                  {!isAddingNew && builtinIdSet.has(editingItem.id) && editedIdSet.has(editingItem.id) && (
                    <button
                      type="button"
                      onClick={() => handleRestoreSingleBuiltin(editingItem.id)}
                      className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore Original</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingItem(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || isUploading}
                    className="px-5 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] disabled:opacity-60 text-white font-bold whitespace-nowrap shrink-0"
                  >
                    {isSaving ? 'Saving...' : isAddingNew ? 'Add Style to Storefront' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
