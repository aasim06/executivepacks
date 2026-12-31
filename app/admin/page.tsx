'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Boxes, 
  Bot, 
  MessageSquare, 
  Settings, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  ExternalLink, 
  Printer, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Truck, 
  ArrowUpRight, 
  Save, 
  RefreshCw, 
  Eye, 
  X, 
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  ChevronDown,
  Layers,
  Send,
  Building,
  UserCheck,
  ArrowRight,
  QrCode,
  Download,
  Copy,
  Check,
  Kanban,
  FileText,
  SlidersHorizontal,
  ChevronRight,
  AlertCircle,
  TrendingUp,
  Activity,
  Factory,
  Bell,
  Calendar,
  DollarSign,
  Upload,
  Ruler,
  ImagePlus,
  LogOut
} from 'lucide-react';
import BaileysTerminal from '@/components/BaileysTerminal';
import BrandLogo from '@/components/BrandLogo';
import DielineStudio from '@/components/DielineStudio';
import AdminSiteCmsPanel from '@/components/AdminSiteCmsPanel';
import AdminIndustryStylesPanel from '@/components/AdminIndustryStylesPanel';
import AdminLoginScreen from '@/components/AdminLoginScreen';
import {
  SITE_CMS_EVENT,
  fetchAndSyncSiteCms,
  getCachedSiteCms,
  resolveIndustryStyleItems,
  uploadAdminMediaFile,
} from '@/lib/homepageCms';
import { INDUSTRY_STYLE_ITEMS } from '@/data/industryCatalog';
import { B2BOrder, CustomerInquiry, PlatformConfig, AIAgentConfig } from '@/types/admin';
import { 
  INITIAL_ORDERS, 
  INITIAL_INQUIRIES, 
  INITIAL_CONFIG, 
  INITIAL_AI_CONFIG, 
  STORAGE_KEYS,
  CATEGORY_LABELS
} from '@/lib/adminStore';
import { PACKAGING_PRODUCTS, PackagingProduct } from '@/data/categories';

export default function AdminDashboardPage() {
  const [authStatus, setAuthStatus] = useState<'checking' | 'unauthenticated' | 'authenticated'>('checking');
  const [adminUsername, setAdminUsername] = useState('admin');

  useEffect(() => {
    let active = true;
    fetch('/api/admin-auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.authenticated) {
          setAdminUsername(String(json.username || 'admin'));
          setAuthStatus('authenticated');
        } else {
          setAuthStatus('unauthenticated');
        }
      })
      .catch(() => {
        if (active) setAuthStatus('unauthenticated');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch {
      // ignore network error and clear local gate
    }
    setAuthStatus('unauthenticated');
  };

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#010D2B] text-white flex flex-col items-center justify-center gap-3 p-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#3CD4FB] border-t-transparent animate-spin" />
        <p className="text-xs font-mono uppercase tracking-widest text-[#7DD3FC]">
          Verifying Admin Session...
        </p>
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return (
      <AdminLoginScreen
        onSuccess={(user) => {
          setAdminUsername(user);
          setAuthStatus('authenticated');
        }}
      />
    );
  }

  return <AdminDashboardWorkspace adminUsername={adminUsername} onLogout={handleLogout} />;
}

function AdminDashboardWorkspace({
  adminUsername,
  onLogout,
}: {
  adminUsername: string;
  onLogout: () => void;
}) {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'pipeline' | 'products' | 'industry-styles' | 'dielines' | 'site-cms' | 'ai-agent' | 'inquiries' | 'baileys' | 'settings'>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [industryStylesCount, setIndustryStylesCount] = useState<number>(INDUSTRY_STYLE_ITEMS.length);

  // Data States
  const [orders, setOrders] = useState<B2BOrder[]>(INITIAL_ORDERS);
  const [products, setProducts] = useState<PackagingProduct[]>(PACKAGING_PRODUCTS);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>(INITIAL_INQUIRIES);
  const [platformConfig, setPlatformConfig] = useState<PlatformConfig>(INITIAL_CONFIG);
  const [aiConfig, setAiConfig] = useState<AIAgentConfig>(INITIAL_AI_CONFIG);

  // Filter & Search States
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [orderCityFilter, setOrderCityFilter] = useState<string>('All');
  const [stageFilter, setStageFilter] = useState<string | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  
  // Modals
  const [selectedOrderForInspect, setSelectedOrderForInspect] = useState<B2BOrder | null>(null);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<PackagingProduct | null>(null);
  const [isAddingNewProduct, setIsAddingNewProduct] = useState(false);

  // Toast Banner Helper
  const flashToast = (msg: string) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(null), 3500);
  };

  // Load Persisted Data on Mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders));
      } else {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      }

      const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (savedProducts) setProducts(JSON.parse(savedProducts));

      const savedInquiries = localStorage.getItem(STORAGE_KEYS.INQUIRIES);
      if (savedInquiries) setInquiries(JSON.parse(savedInquiries));

      const savedConfig = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (savedConfig) setPlatformConfig(JSON.parse(savedConfig));

      const savedAIConfig = localStorage.getItem(STORAGE_KEYS.AI_CONFIG);
      if (savedAIConfig) setAiConfig(JSON.parse(savedAIConfig));
    } catch (e) {
      console.error('Error loading admin store from localStorage:', e);
    }

    const syncIndustryCount = () => {
      setIndustryStylesCount(resolveIndustryStyleItems(getCachedSiteCms()).length);
    };
    syncIndustryCount();
    void fetchAndSyncSiteCms().then((loaded) => {
      setIndustryStylesCount(resolveIndustryStyleItems(loaded).length);
    });
    window.addEventListener(SITE_CMS_EVENT, syncIndustryCount);
    window.addEventListener('storage', syncIndustryCount);
    return () => {
      window.removeEventListener(SITE_CMS_EVENT, syncIndustryCount);
      window.removeEventListener('storage', syncIndustryCount);
    };
  }, []);

  // Copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    flashToast(`Copied ${text} to clipboard`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Order Status Updater
  const handleUpdateOrderStatus = (orderId: string, newStatus: B2BOrder['status']) => {
    const updated = orders.map(ord => ord.id === orderId ? { ...ord, status: newStatus } : ord);
    setOrders(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    }
    if (selectedOrderForInspect && selectedOrderForInspect.id === orderId) {
      setSelectedOrderForInspect({ ...selectedOrderForInspect, status: newStatus });
    }
    flashToast(`Order #${orderId} moved to: ${newStatus}`);
  };

  // Delete Order
  const handleDeleteOrder = (orderId: string) => {
    if (!confirm(`Are you sure you want to delete order ${orderId}?`)) return;
    const updated = orders.filter(ord => ord.id !== orderId);
    setOrders(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    }
    setSelectedOrderForInspect(null);
    flashToast(`Order ${orderId} removed from production ledger.`);
  };

  // Product Handlers
  const handleSaveProduct = (prodData: PackagingProduct) => {
    let updated: PackagingProduct[];
    if (isAddingNewProduct) {
      updated = [prodData, ...products];
    } else {
      updated = products.map(p => p.id === prodData.id ? prodData : p);
    }
    setProducts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      window.dispatchEvent(new Event('executive_catalog_updated'));
    }
    setShowEditProductModal(false);
    setEditingProduct(null);
    flashToast(`Product "${prodData.name}" saved in master catalog.`);
  };

  const handleDeleteProduct = (prodId: string) => {
    if (!confirm('Are you sure you want to remove this packaging line from the catalog?')) return;
    const updated = products.filter(p => p.id !== prodId);
    setProducts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      window.dispatchEvent(new Event('executive_catalog_updated'));
    }
    flashToast('Product removed from active catalog.');
  };

  // Platform & AI Config Handlers
  const handleSavePlatformConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(platformConfig));
    }
    flashToast('Plant & Platform settings updated successfully.');
  };

  const handleSaveAIConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(aiConfig));
    }
    flashToast('AI Agent rules and knowledge base synced.');
  };

  const handleUpdateInquiryStatus = (inqId: string, newStatus: CustomerInquiry['status']) => {
    const updated = inquiries.map(inq => inq.id === inqId ? { ...inq, status: newStatus } : inq);
    setInquiries(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(updated));
    }
    flashToast(`Lead status updated to: ${newStatus}`);
  };

  // Export Filtered Orders to CSV
  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Company', 'Contact', 'Phone', 'City', 'Product Line', 'Quantity', 'Dimensions', 'Finish', 'Status'];
    const rows = filteredOrders.map(o => [
      o.id,
      o.createdAt,
      `"${o.company.replace(/"/g, '""')}"`,
      `"${o.contactName.replace(/"/g, '""')}"`,
      o.phone,
      o.city,
      `"${o.productName.replace(/"/g, '""')}"`,
      o.quantity,
      `"${o.dimensions.replace(/"/g, '""')}"`,
      o.finish,
      o.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Executive_Packs_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    flashToast('Wholesale Orders CSV Exported Successfully');
  };

  // Computed KPIs
  const kpis = useMemo(() => {
    const inProductionCount = orders.filter(o => o.status === 'In Production').length;
    const pendingCADCount = orders.filter(o => o.status === 'Pending CAD Proof').length;
    const dispatchedCount = orders.filter(o => o.status === 'Dispatched' || o.status === 'Delivered').length;
    const totalPieces = orders.reduce((sum, o) => sum + (o.quantity || 0), 0);
    return {
      totalOrders: orders.length,
      inProductionCount,
      pendingCADCount,
      dispatchedCount,
      totalPieces
    };
  }, [orders]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(ord => {
      const matchesSearch = 
        ord.id.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
        ord.company.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
        ord.contactName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
        ord.productName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
        ord.city.toLowerCase().includes(orderSearchQuery.toLowerCase());

      const matchesStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
      const matchesCity = orderCityFilter === 'All' || ord.city.toLowerCase() === orderCityFilter.toLowerCase();
      
      let matchesStage = true;
      if (stageFilter) {
        matchesStage = ord.status === stageFilter;
      }

      return matchesSearch && matchesStatus && matchesCity && matchesStage;
    });
  }, [orders, orderSearchQuery, orderStatusFilter, orderCityFilter, stageFilter]);

  // Production Stages Definition
  const PIPELINE_STAGES = [
    {
      step: '01',
      id: 'Pending CAD Proof',
      name: 'CAD Dieline & Proofing',
      subtitle: 'Laser Plotter & 1:1 Sample Approval',
      count: orders.filter(o => o.status === 'Pending CAD Proof').length,
      badgeColor: 'border-sky-200 text-sky-700 bg-sky-50',
      activeBorder: 'border-sky-500 ring-1 ring-sky-500/40'
    },
    {
      step: '02',
      id: 'Printing',
      name: 'Offset & Flexo Printing',
      subtitle: 'Heidelberg CMYK & Food-Safe Inks',
      count: 0,
      badgeColor: 'border-indigo-200 text-indigo-700 bg-indigo-50',
      activeBorder: 'border-indigo-500 ring-1 ring-indigo-500/40'
    },
    {
      step: '03',
      id: 'In Production',
      name: 'Die-Cutting & Creasing',
      subtitle: 'Bobst Platen Creaser Machine Run',
      count: orders.filter(o => o.status === 'In Production').length,
      badgeColor: 'border-[#BFDBFE] text-[#0058D4] bg-[#EFF6FF]',
      activeBorder: 'border-[#0058D4] ring-1 ring-[#0058D4]/40'
    },
    {
      step: '04',
      id: 'QC & Pack',
      name: 'QC Burst & Drop Test',
      subtitle: '32 ECT Testing & Bundle Shrink Wrap',
      count: 0,
      badgeColor: 'border-purple-200 text-purple-700 bg-purple-50',
      activeBorder: 'border-purple-500 ring-1 ring-purple-500/40'
    },
    {
      step: '05',
      id: 'Dispatched',
      name: 'Nationwide Freight',
      subtitle: 'TCS / Daewoo Cargo Freight Corridor',
      count: orders.filter(o => o.status === 'Dispatched' || o.status === 'Delivered').length,
      badgeColor: 'border-emerald-200 text-emerald-700 bg-emerald-50',
      activeBorder: 'border-emerald-500 ring-1 ring-emerald-500/40'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 flex flex-col md:flex-row font-sans selection:bg-[#0058D4]/15 selection:text-[#011C6B]">
      
      {/* Toast Notification */}
      {saveBanner && (
        <div className="fixed top-6 right-6 z-50 bg-white text-slate-900 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4 border border-slate-200 ring-1 ring-emerald-500/15">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* =========================================================================
          SIDEBAR NAVIGATION (CLEAN LIGHT ENTERPRISE ERP)
         ========================================================================= */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 sm:p-5 flex flex-col justify-between shrink-0 shadow-[2px_0_12px_rgba(15,23,42,0.03)]">
        <div>
          {/* Logo & Corporate Brand */}
          <div className="pb-5 border-b border-slate-200/80">
            <a href="/" className="block hover:opacity-95 transition">
              <BrandLogo variant="light" size="sm" />
            </a>
            <span className="text-[10px] font-mono text-[#0058D4] font-semibold tracking-wider block mt-2">
              Est. 1984 • Enterprise ERP
            </span>

            {/* Quick Live Status Pill */}
            <div className="mt-4 flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-slate-700 font-semibold text-[10px]">Plant Unit 1 (Kasur Rd)</span>
              </div>
              <span className="text-[9px] font-mono font-bold text-emerald-700 uppercase">ONLINE</span>
            </div>
          </div>

          {/* Back to Website Button */}
          <div className="py-3">
            <a 
              href="/"
              className="flex items-center justify-between text-xs text-slate-600 hover:text-[#011C6B] px-3 py-2 rounded-xl hover:bg-[#EFF6FF] bg-slate-50 border border-slate-200 hover:border-[#BFDBFE] transition group whitespace-nowrap"
            >
              <div className="flex items-center gap-2">
                <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0058D4] transition" />
                <span className="font-semibold">Customer Storefront</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">3D Web</span>
            </a>
          </div>

          {/* Grouped Navigation Links */}
          <nav className="space-y-6 mt-2">
            
            {/* GROUP 1: CORE OPERATIONS */}
            <div>
              <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Operations &amp; Batches
              </p>
              <div className="space-y-1">
                <button
                  onClick={() => { setActiveTab('overview'); setStageFilter(null); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'overview'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutDashboard className={`w-4 h-4 ${activeTab === 'overview' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Dashboard Overview</span>
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'orders'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className={`w-4 h-4 ${activeTab === 'orders' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Orders &amp; Invoices</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {orders.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('pipeline')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'pipeline'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Kanban className={`w-4 h-4 ${activeTab === 'pipeline' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Production Pipeline</span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#0058D4] animate-pulse"></span>
                </button>
              </div>
            </div>

            {/* GROUP 2: INVENTORY & CATALOG */}
            <div>
              <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Catalog &amp; Specs
              </p>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('products')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'products'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Boxes className={`w-4 h-4 ${activeTab === 'products' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Packaging Catalog</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {products.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('industry-styles')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'industry-styles'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Layers className={`w-4 h-4 ${activeTab === 'industry-styles' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Industry Styles</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {industryStylesCount}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('dielines')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'dielines'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Ruler className={`w-4 h-4 ${activeTab === 'dielines' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>CAD DieLine Studio</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE]">
                    6 CAD
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('site-cms')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'site-cms'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ImagePlus className={`w-4 h-4 ${activeTab === 'site-cms' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>Site Cards &amp; Pics</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    CMS
                  </span>
                </button>
              </div>
            </div>

            {/* GROUP 3: CLIENT RELATIONS & WHATSAPP */}
            <div>
              <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Client Desk &amp; AI
              </p>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('inquiries')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'inquiries'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MessageSquare className={`w-4 h-4 ${activeTab === 'inquiries' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>WhatsApp CRM Leads</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-50 text-[#0058D4] border border-sky-200">
                    {inquiries.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('baileys')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'baileys'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <QrCode className={`w-4 h-4 ${activeTab === 'baileys' ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>WhatsApp Baileys QR</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    LIVE
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('ai-agent')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'ai-agent'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bot className={`w-4 h-4 ${activeTab === 'ai-agent' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                    <span>AI Agent Settings</span>
                  </div>
                </button>
              </div>
            </div>

            {/* GROUP 4: SETTINGS */}
            <div>
              <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Plant Config
              </p>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition text-left whitespace-nowrap ${
                    activeTab === 'settings'
                      ? 'bg-[#EFF6FF] text-[#011C6B] border border-[#BFDBFE] font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-[#0058D4]' : 'text-slate-400'}`} />
                  <span>Platform Settings</span>
                </button>
              </div>
            </div>

          </nav>
        </div>

        {/* Sidebar Footer: Plant Specs & Admin Profile */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-slate-500 text-[10px] font-mono">
              <span>FACTORY CORRIDOR</span>
              <span className="text-[#0058D4] font-bold">21 KM KASUR RD</span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-700 font-medium">
              <span>Machines: 2x Bobst Die Cut</span>
              <span className="text-emerald-700 font-bold">Heidelberg 4C</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-8 h-8 rounded-lg bg-[#011C6B] flex items-center justify-center font-bold text-xs text-white shadow-xs uppercase">
              {adminUsername.slice(0, 2) || 'AD'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">{adminUsername}</p>
              <p className="text-[10px] text-slate-500 truncate">Authenticated Admin</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          MAIN APPLICATION WORKSPACE
         ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* =======================================================================
            TOP STICKY APPLICATION APP BAR (CLEAN WHITE HEADER)
           ======================================================================= */}
        <header className="h-16 bg-white/95 border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-md">
          
          {/* Breadcrumb & Context */}
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <Factory className="w-4 h-4 text-[#0058D4] shrink-0" />
            <span className="font-semibold text-slate-700 hidden sm:inline">Executive Packs ERP</span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="font-mono text-[11px] text-slate-500 hidden md:inline">Plant 1 (Lahore)</span>
            <span className="text-slate-300 hidden md:inline">/</span>
            <span className="font-bold text-[#041238] capitalize truncate">{activeTab.replace('-', ' ')}</span>
          </div>

          {/* Center / Right Control Panel */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            


            {/* Quick Sign Out */}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-semibold transition shadow-xs whitespace-nowrap cursor-pointer"
              title="Sign out of Admin Panel"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 hover:text-[#011C6B] border border-slate-200 transition relative shadow-xs"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0058D4]"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 z-50 animate-in fade-in text-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="font-bold text-[#041238] uppercase text-[10px] tracking-wider">Plant Alerts (3)</span>
                    <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-700">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-bold text-[#041238] text-[11px]">EP-2026-87412 • CAD Approved</p>
                      <p className="text-[10px] text-slate-600 mt-0.5">Lahore Luxury Apparel Co approved 1:1 dieline fold line proof.</p>
                      <span className="text-[9px] text-[#0058D4] font-mono font-bold mt-1 block">15 mins ago</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-bold text-[#041238] text-[11px]">WhatsApp Inquiry Captured</p>
                      <p className="text-[10px] text-slate-600 mt-0.5">Bakery client requested quote for 10,000 custom cake carry boxes.</p>
                      <span className="text-[9px] text-emerald-700 font-mono font-bold mt-1 block">1 hour ago</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-bold text-[#041238] text-[11px]">Baileys Gateway Synced</p>
                      <p className="text-[10px] text-slate-600 mt-0.5">Multi-Device socket connection active and listening for customer inquiries.</p>
                      <span className="text-[9px] text-slate-500 font-mono mt-1 block">Plant Online</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Primary Action: New Manual Order */}
            <button
              onClick={() => setShowCreateOrderModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-md shadow-[#011C6B]/15 active:scale-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">New Batch Order</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">

          {/* =========================================================================
              TAB 1: DASHBOARD OVERVIEW (CLEAN LIGHT INDUSTRIAL REFINEMENT)
             ========================================================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Top Banner & Quick Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                      Manufacturing & Operations Hub
                    </h1>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-sky-50 text-[#0058D4] border border-sky-200 whitespace-nowrap shrink-0">
                      LIVE
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Real-time plant floor monitoring, wholesale volume revenue, and active Pakistan freight dispatches.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleExportCSV}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#041238] border border-slate-200 shadow-xs text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                    title="Export all orders to CSV"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Export Ledger</span>
                  </button>

                  <button
                    onClick={() => flashToast('Real-time factory metrics re-synchronized')}
                    className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-[#011C6B] border border-slate-200 shadow-xs transition"
                    title="Refresh Data"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 4 ELEVATED CLEAN WHITE KPI METRICS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Metric 1: Revenue Volume */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden group hover:border-[#93C5FD] hover:shadow-md transition">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Total Boxes Ordered</span>
                    <div className="p-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#0058D4]">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#041238] tracking-tight">
                    {kpis.totalPieces.toLocaleString()} pcs
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>Active Production Queue</span>
                    </span>
                    <span className="text-slate-400 font-mono">Direct WhatsApp</span>
                  </div>
                </div>

                {/* Metric 2: Active Wholesale Batches */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden group hover:border-[#93C5FD] hover:shadow-md transition">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Total Factory Batches</span>
                    <div className="p-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-600">
                      <Boxes className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#041238] tracking-tight">
                    {kpis.totalOrders} Batches
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                    <span className="text-[#0058D4] font-semibold">
                      {kpis.pendingCADCount} Awaiting CAD Proof
                    </span>
                    <span className="text-slate-500 font-mono">{kpis.totalPieces.toLocaleString()} pcs</span>
                  </div>
                </div>

                {/* Metric 3: Machine Floor Capacity */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden group hover:border-[#93C5FD] hover:shadow-md transition">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">In Production Lines</span>
                    <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#0058D4] tracking-tight">
                    {kpis.inProductionCount} Batches
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                      <span>Floor Capacity: 74%</span>
                      <span className="text-emerald-700 font-semibold">On-Schedule (5-7d)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#0058D4] h-full rounded-full" style={{ width: '74%' }}></div>
                    </div>
                  </div>
                </div>

                {/* Metric 4: Dispatched Logistics */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden group hover:border-emerald-300 hover:shadow-md transition">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Dispatched / Delivered</span>
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                      <Truck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-emerald-700 tracking-tight">
                    {kpis.dispatchedCount} Batches
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                    <span className="text-emerald-700 font-semibold">TCS / Daewoo Cargo</span>
                    <span className="text-slate-500 font-mono">Nationwide PK</span>
                  </div>
                </div>

              </div>

              {/* =====================================================================
                  CONNECTED INDUSTRIAL PRODUCTION PIPELINE TRACKER (STEPPER)
                 ===================================================================== */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#0058D4]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#041238]">
                      Factory Production Pipeline Stepper
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span>Click any stage below to filter production orders</span>
                    {stageFilter && (
                      <button
                        onClick={() => setStageFilter(null)}
                        className="text-[#0058D4] hover:underline font-bold ml-1 whitespace-nowrap shrink-0"
                      >
                        (Clear Filter)
                      </button>
                    )}
                  </div>
                </div>

                {/* Connected Stepper Flow */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {PIPELINE_STAGES.map((stg, idx) => {
                    const isSelected = stageFilter === stg.id;
                    return (
                      <div
                        key={stg.step}
                        onClick={() => setStageFilter(stageFilter === stg.id ? null : stg.id)}
                        className={`p-3.5 rounded-xl border transition cursor-pointer relative flex flex-col justify-between ${
                          isSelected 
                            ? 'bg-[#EFF6FF] border-[#0058D4] shadow-sm ring-1 ring-[#0058D4]/30' 
                            : 'bg-slate-50/80 border-slate-200 hover:border-[#93C5FD] hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono font-bold text-slate-400">
                              STAGE {stg.step}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border whitespace-nowrap shrink-0 ${stg.badgeColor}`}>
                              {stg.count} {stg.count === 1 ? 'Batch' : 'Batches'}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-[#041238] leading-snug">
                            {stg.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                            {stg.subtitle}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[10px]">
                          <span className={stg.count > 0 ? 'text-[#0058D4] font-bold' : 'text-slate-400'}>
                            {stg.count > 0 ? '● Active Batch' : 'Standby'}
                          </span>
                          <span className="text-slate-400 font-mono">
                            {idx < 4 ? '➔' : '✓'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* =====================================================================
                  RECENT ORDERS & INVOICES (HIGHLY POLISHED TABLE)
                 ===================================================================== */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                
                {/* Table Header & Controls Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#041238]">
                      Recent Wholesale Production Orders
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Showing {filteredOrders.length} active batch orders in factory ledger.
                    </p>
                  </div>

                  {/* Filters & Actions */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        placeholder="Search ID, client, box..."
                        className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0058D4] focus:ring-2 focus:ring-[#0058D4]/15 w-44 sm:w-56"
                      />
                    </div>

                    {/* Status filter buttons */}
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0058D4]"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending CAD Proof">Pending CAD</option>
                      <option value="In Production">In Production</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>

                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-[#0058D4] hover:text-[#011C6B] flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] transition whitespace-nowrap shrink-0"
                    >
                      <span>Full Ledger</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Table Data */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                        <th className="pb-3 pl-2">Job Ticket #</th>
                        <th className="pb-3">Client / Enterprise</th>
                        <th className="pb-3">Packaging Line & Material</th>
                        <th className="pb-3">Quantity</th>
                        <th className="pb-3">Artwork &amp; Channel</th>
                        <th className="pb-3">Manufacturing Status</th>
                        <th className="pb-3 text-right pr-2">Quick Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/90 transition group">
                          
                          {/* Order ID & Copy */}
                          <td className="py-3.5 pl-2 font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-[#0058D4]">{ord.id}</span>
                              <button
                                onClick={() => handleCopy(ord.id, ord.id)}
                                className="text-slate-400 hover:text-[#011C6B] p-1 rounded transition opacity-0 group-hover:opacity-100"
                                title="Copy Order ID"
                              >
                                {copiedId === ord.id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{ord.createdAt}</span>
                          </td>

                          {/* Client & City */}
                          <td className="py-3.5">
                            <p className="font-bold text-[#041238] text-xs leading-snug">{ord.company}</p>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                              <span>{ord.contactName}</span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 text-slate-600">
                                <MapPin className="w-2.5 h-2.5 text-[#0058D4]" />
                                {ord.city}
                              </span>
                            </div>
                          </td>

                          {/* Product Line & Specs */}
                          <td className="py-3.5">
                            <p className="font-semibold text-slate-800 text-xs">{ord.productName}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] text-slate-500 font-mono">
                                {ord.dimensions}
                              </span>
                              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                                {ord.finish}
                              </span>
                            </div>
                          </td>

                          {/* Quantity */}
                          <td className="py-3.5 font-mono">
                            <span className="font-bold text-[#041238] text-xs">{ord.quantity.toLocaleString()}</span>
                            <span className="text-slate-500 text-[10px] ml-1">pcs</span>
                          </td>

                          {/* Channel */}
                          <td className="py-3.5">
                            <span className="font-bold text-slate-800 text-xs truncate block max-w-[140px]">
                              {ord.artworkName || 'WhatsApp Preview'}
                            </span>
                            <span className="text-[10px] text-emerald-700 block font-semibold">
                              {ord.paymentStatus}
                            </span>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${
                              ord.status === 'In Production' 
                                ? 'bg-[#EFF6FF] text-[#0058D4] border-[#BFDBFE]' :
                              ord.status === 'Pending CAD Proof' 
                                ? 'bg-sky-50 text-sky-700 border-sky-200' :
                              ord.status === 'Dispatched' 
                                ? 'bg-purple-50 text-purple-700 border-purple-200' :
                              'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                              <span>{ord.status}</span>
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 text-right pr-2">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Inspect Button */}
                              <button
                                onClick={() => setSelectedOrderForInspect(ord)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-[#041238] transition"
                                title="Inspect Full Job Ticket & CAD Proof"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Direct WhatsApp Client Button */}
                              <a
                                href={`https://wa.me/${ord.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                  `Assalam-o-Alaikum ${ord.contactName}! Executive Packs factory ki taraf se aap ka Job Ticket #${ord.id} (${ord.quantity.toLocaleString()} pcs ${ord.productName}) status: "${ord.status}" hai. Delivery schedule & proofs ke liye hum hazir hain.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"
                                title="Send WhatsApp Update to Client"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredOrders.length === 0 && (
                    <div className="text-center py-12 text-slate-500 text-xs space-y-2">
                      <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
                      <p>No manufacturing orders match your filter criteria.</p>
                      <button
                        onClick={() => { setOrderSearchQuery(''); setOrderStatusFilter('All'); setStageFilter(null); }}
                        className="text-[#0058D4] underline font-bold whitespace-nowrap"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 2: WHOLESALE ORDERS & LEDGER (DEDICATED FULL TAB)
             ========================================================================= */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                    Wholesale Orders & Commercial Invoices
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage CAD dieline tickets, print factory delivery challans, and communicate with corporate clients.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#041238] border border-slate-200 shadow-xs text-xs font-bold flex items-center gap-2 transition whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => setShowCreateOrderModal(true)}
                    className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span>Create Manual Order</span>
                  </button>
                </div>
              </div>

              {/* Advanced Search & Filtering Toolbar */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search by ID, company, city, box..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] focus:ring-2 focus:ring-[#0058D4]/15 placeholder-slate-400"
                  />
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  {['All', 'Pending CAD Proof', 'In Production', 'Dispatched', 'Delivered'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
                        orderStatusFilter === status
                          ? 'bg-[#011C6B] text-white shadow-xs'
                          : 'bg-slate-50 text-slate-600 hover:text-[#041238] hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Orders Table */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                        <th className="pb-3 pl-2">Job Ticket #</th>
                        <th className="pb-3">Client & Location</th>
                        <th className="pb-3">Packaging Specifications</th>
                        <th className="pb-3">Quantity</th>
                        <th className="pb-3">Channel</th>
                        <th className="pb-3">Live Status</th>
                        <th className="pb-3 text-right pr-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/90 transition">
                          <td className="py-3.5 pl-2 font-mono">
                            <span className="font-bold text-[#0058D4]">{ord.id}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{ord.createdAt}</span>
                          </td>
                          <td className="py-3.5">
                            <p className="font-bold text-[#041238] text-xs">{ord.company}</p>
                            <p className="text-[10px] text-slate-500">{ord.contactName} • {ord.city}</p>
                          </td>
                          <td className="py-3.5">
                            <p className="text-slate-800 font-semibold">{ord.productName}</p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              {ord.dimensions} • Finish: {ord.finish}
                            </p>
                          </td>
                          <td className="py-3.5 font-mono">
                            <span className="font-bold text-[#041238]">{ord.quantity.toLocaleString()} pcs</span>
                          </td>
                          <td className="py-3.5">
                            <span className="text-xs font-bold text-emerald-700 block">{ord.paymentStatus}</span>
                            <span className="text-[10px] text-slate-500 block truncate max-w-[140px]">{ord.artworkName || 'WhatsApp Desk'}</span>
                          </td>
                          <td className="py-3.5">
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                              className="bg-white border border-slate-200 text-[11px] font-bold text-slate-800 rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#0058D4]"
                            >
                              <option value="Pending CAD Proof">Pending CAD Proof</option>
                              <option value="In Production">In Production</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3.5 text-right pr-2">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedOrderForInspect(ord)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                title="Inspect Full Factory Challan"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteOrder(ord.id)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition"
                                title="Delete Order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 3: KANBAN PRODUCTION PIPELINE VIEW
             ========================================================================= */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                    Factory Floor Kanban Pipeline
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Visual batch flow from CAD Laser Plotter to Heidelberg Presses and TCS Nationwide Freight corridor.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#0058D4] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded-lg font-mono font-bold">Heidelberg 4C + 2x Bobst Creasers Active</span>
                </div>
              </div>

              {/* Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* Column 1: CAD Proofing */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
                        1. CAD Dieline Proofing
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-50 text-sky-700 border border-sky-200">
                        {orders.filter(o => o.status === 'Pending CAD Proof').length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {orders.filter(o => o.status === 'Pending CAD Proof').map(ord => (
                        <div key={ord.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:border-sky-300 hover:bg-white transition">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#0058D4]">{ord.id}</span>
                            <span className="text-[10px] text-slate-500">{ord.city}</span>
                          </div>
                          <p className="font-bold text-[#041238] text-xs leading-snug">{ord.company}</p>
                          <p className="text-[11px] text-slate-600">{ord.productName}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/80">
                            <span>{ord.quantity.toLocaleString()} pcs</span>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'In Production')}
                              className="text-sky-700 hover:text-[#011C6B] font-bold whitespace-nowrap shrink-0"
                            >
                              Move to Press ➔
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column 2: In Production */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <span className="text-xs font-bold text-[#0058D4] uppercase tracking-wider">
                        2. Floor Production & Die-Cut
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EFF6FF] text-[#0058D4] border border-[#BFDBFE]">
                        {orders.filter(o => o.status === 'In Production').length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {orders.filter(o => o.status === 'In Production').map(ord => (
                        <div key={ord.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:border-[#93C5FD] hover:bg-white transition">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#0058D4]">{ord.id}</span>
                            <span className="text-[10px] text-slate-500">{ord.city}</span>
                          </div>
                          <p className="font-bold text-[#041238] text-xs leading-snug">{ord.company}</p>
                          <p className="text-[11px] text-slate-600">{ord.productName}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/80">
                            <span>{ord.quantity.toLocaleString()} pcs</span>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'Dispatched')}
                              className="text-[#0058D4] hover:text-[#011C6B] font-bold whitespace-nowrap shrink-0"
                            >
                              Move to Dispatch ➔
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column 3: Dispatched Freight */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                        3. Freight In-Transit
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        {orders.filter(o => o.status === 'Dispatched').length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {orders.filter(o => o.status === 'Dispatched').map(ord => (
                        <div key={ord.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:border-purple-300 hover:bg-white transition">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#0058D4]">{ord.id}</span>
                            <span className="text-[10px] text-slate-500">{ord.city}</span>
                          </div>
                          <p className="font-bold text-[#041238] text-xs leading-snug">{ord.company}</p>
                          <p className="text-[11px] text-slate-600">{ord.productName}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/80">
                            <span>TCS Cargo</span>
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'Delivered')}
                              className="text-purple-700 hover:text-purple-900 font-bold whitespace-nowrap shrink-0"
                            >
                              Mark Delivered ✓
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column 4: Delivered */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                        4. Completed & Delivered
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {orders.filter(o => o.status === 'Delivered').length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {orders.filter(o => o.status === 'Delivered').map(ord => (
                        <div key={ord.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:bg-white transition">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-emerald-700">{ord.id}</span>
                            <span className="text-[10px] text-slate-500">{ord.city}</span>
                          </div>
                          <p className="font-bold text-[#041238] text-xs leading-snug">{ord.company}</p>
                          <p className="text-[11px] text-slate-600">{ord.productName}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/80">
                            <span className="text-emerald-700 font-semibold">100% Completed</span>
                            <button
                              onClick={() => setSelectedOrderForInspect(ord)}
                              className="text-slate-600 hover:text-[#041238] font-semibold whitespace-nowrap shrink-0"
                            >
                              Inspect
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 4: PACKAGING PRODUCTS CATALOG
             ========================================================================= */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                    Certified Packaging Lines Catalog
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage certified packaging lines, MOQ volume discounts, board materials, and images.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setIsAddingNewProduct(true);
                    setEditingProduct({
                      id: `pack-${Date.now()}`,
                      name: '',
                      category: 'bakery-boxes',
                      categoryLabel: 'Bakery Boxes',
                      tagline: '',
                      description: '',
                      image: '/products/ep/bakery-1.jpg',
                      badge: 'Drop-Tested 32 ECT',
                      badgeColor: 'bg-[#E6F4FF] text-[#0039A2]',
                      moq: 250,
                      leadTime: '5-7 Days',
                      materials: ['Corrugated Cardboard', 'Eco Soy Ink'],
                      features: ['Double-wall crush resistance', 'Easy fold assembly'],
                      dimensions: { standard: '300mm × 200mm × 100mm', customizable: true },
                      pricingTiers: [
                        { qty: '250 pcs' },
                        { qty: '1,000 pcs' },
                      ],
                    });
                    setShowEditProductModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-1.5 transition self-start sm:self-auto shadow-sm whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>Add New Packaging Line</span>
                </button>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((prod) => (
                  <div key={prod.id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between group hover:border-[#93C5FD] hover:shadow-md transition shadow-xs">
                    <div>
                      {/* Product Image */}
                      <div className="relative h-44 bg-slate-100 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#041238] backdrop-blur-sm border border-slate-200 shadow-xs">
                          {prod.categoryLabel}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-[#041238] text-sm line-clamp-1">{prod.name}</h3>
                          <span className="text-[#0058D4] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-md font-bold text-[10px] shrink-0">
                            MOQ {prod.moq}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {prod.description}
                        </p>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                          <span>MOQ: <strong className="text-[#041238]">{prod.moq} pcs</strong></span>
                          <span>Lead Time: <strong className="text-[#041238]">{prod.leadTime}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">ID: {prod.id}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setIsAddingNewProduct(false);
                            setEditingProduct({ ...prod });
                            setShowEditProductModal(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] text-xs font-bold text-[#041238] hover:text-[#0058D4] border border-slate-200 transition flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Edit className="w-3 h-3 text-[#0058D4]" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB: INDUSTRY PACKAGING REFERENCE STYLES MANAGER
             ========================================================================= */}
          {activeTab === 'industry-styles' && (
            <AdminIndustryStylesPanel onToast={flashToast} />
          )}

          {/* =========================================================================
              TAB: CAD DIELINE STUDIO (6 PACKAGING ARCHITECTURES)
             ========================================================================= */}
          {activeTab === 'dielines' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                    CAD DieLine &amp; Dimensional Blueprint Studio
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Select any of the 6 core box styles, enter mm dimensions, inspect flat sheet sizes &amp; export PNG/SVG blueprints for clients.
                  </p>
                </div>
                <a
                  href="/dieline-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EFF6FF] text-[#0058D4] border border-slate-200 hover:border-[#BFDBFE] text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs whitespace-nowrap shrink-0"
                >
                  <span>Open Client Studio View</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>

              <DielineStudio mode="admin" onToast={flashToast} />
            </div>
          )}

          {/* =========================================================================
              TAB: SITE CARDS, HERO BOXES & SECTION MEDIA CMS
             ========================================================================= */}
          {activeTab === 'site-cms' && (
            <AdminSiteCmsPanel onToast={flashToast} />
          )}

          {/* =========================================================================
              TAB 5: WHATSAPP LEADS & CRM
             ========================================================================= */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                    WhatsApp Customer Inquiries & CRM Leads
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Captured from AI Assistant, instant quote calculator, and direct buyer requests.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Client / Business</th>
                        <th className="pb-3">Contact</th>
                        <th className="pb-3">Packaging Interest</th>
                        <th className="pb-3">Volume</th>
                        <th className="pb-3">Lead Status</th>
                        <th className="pb-3 text-right">Direct Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {inquiries.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/90 transition">
                          <td className="py-3.5 text-slate-500 font-mono text-[10px]">{inq.date}</td>
                          <td className="py-3.5">
                            <p className="font-bold text-[#041238] text-xs">{inq.clientName}</p>
                            <p className="text-[10px] text-slate-500">{inq.company}</p>
                          </td>
                          <td className="py-3.5 text-slate-700">
                            <p className="font-mono">{inq.phone}</p>
                            <p className="text-[10px] text-slate-500">{inq.email}</p>
                          </td>
                          <td className="py-3.5 text-slate-800 font-semibold">{inq.boxCategory}</td>
                          <td className="py-3.5 text-[#0058D4] font-bold">{inq.quantityNeeded}</td>
                          <td className="py-3.5">
                            <select
                              value={inq.status}
                              onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value as any)}
                              className="bg-white border border-slate-200 text-[11px] font-bold text-slate-800 rounded-lg px-2 py-1 focus:outline-none focus:border-[#0058D4]"
                            >
                              <option value="New">New</option>
                              <option value="Quote Sent">Quote Sent</option>
                              <option value="Follow Up">Follow Up</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </td>
                          <td className="py-3.5 text-right">
                            <a
                              href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Assalam-o-Alaikum ${inq.clientName}! Executive Packs (Est. 1984) ki taraf se aap ki packaging order (${inq.boxCategory}) ke hawale se rabta kar rahe hain. Apne box size aur quantity ki tafseelat confirm kar dein?`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs whitespace-nowrap shrink-0"
                            >
                              <span>WhatsApp</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB: WHATSAPP BAILEYS QR & REAL-TIME WEB GATEWAY
             ========================================================================= */}
          {activeTab === 'baileys' && (
            <div className="space-y-4">
              <BaileysTerminal flashToast={flashToast} />
            </div>
          )}

          {/* =========================================================================
              TAB: AI AGENT LIVE CONFIGURATION
             ========================================================================= */}
          {activeTab === 'ai-agent' && (
            <div className="space-y-6 max-w-4xl">
              
              <div className="pb-3 border-b border-slate-200">
                <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                  AI Agent Configuration & Knowledge Base
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Customize agent persona, lead time rules, MOQ thresholds, and bilingual speech parameters.
                </p>
              </div>

              <form onSubmit={handleSaveAIConfig} className="space-y-5">
                
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <Bot className="w-4 h-4 text-[#0058D4]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#041238]">
                      Agent Persona & Tone
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Agent Public Display Name
                      </label>
                      <input
                        type="text"
                        value={aiConfig.agentName}
                        onChange={(e) => setAiConfig({ ...aiConfig, agentName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Conversational Style
                      </label>
                      <select
                        value={aiConfig.tone}
                        onChange={(e) => setAiConfig({ ...aiConfig, tone: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] font-semibold"
                      >
                        <option value="professional">Professional & Consultative</option>
                        <option value="friendly-bilingual">Friendly Bilingual (Roman Urdu + English)</option>
                        <option value="direct-engineer">Direct Wholesale Factory Engineer</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Production Lead Time Quoted
                      </label>
                      <input
                        type="text"
                        value={aiConfig.leadTimeNotice}
                        onChange={(e) => setAiConfig({ ...aiConfig, leadTimeNotice: e.target.value })}
                        placeholder="e.g. 5 to 7 business days"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Default MOQ Threshold (Pieces)
                      </label>
                      <input
                        type="number"
                        value={aiConfig.moqRule}
                        onChange={(e) => setAiConfig({ ...aiConfig, moqRule: parseInt(e.target.value) || 50 })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Active Business Offer / Promotion Notice
                    </label>
                    <textarea
                      rows={2}
                      value={aiConfig.customPromoText}
                      onChange={(e) => setAiConfig({ ...aiConfig, customPromoText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#041238]">Google Gemini 3 Flash Core Active</h4>
                      <p className="text-[10px] text-slate-500">Environment key loaded • Real-time bilingual reasoning active</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold">
                    CONNECTED
                  </span>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-2 transition shadow-sm whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>Save AI Configuration</span>
                </button>
              </form>

            </div>
          )}

          {/* =========================================================================
              TAB: PLATFORM SETTINGS
             ========================================================================= */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              
              <div className="pb-3 border-b border-slate-200">
                <h1 className="text-xl sm:text-2xl font-black text-[#041238] tracking-tight">
                  Platform & Corporate Settings
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Configure official company contact channels, warehouse locations, and announcement bars.
                </p>
              </div>

              <form onSubmit={handleSavePlatformConfig} className="space-y-5">
                
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <Building className="w-4 h-4 text-[#0058D4]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#041238]">
                      Corporate Identity & Contact Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Brand / Company Name
                      </label>
                      <input
                        type="text"
                        value={platformConfig.companyName}
                        onChange={(e) => setPlatformConfig({ ...platformConfig, companyName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Brand Tagline / Slogan
                      </label>
                      <input
                        type="text"
                        value={platformConfig.brandTagline}
                        onChange={(e) => setPlatformConfig({ ...platformConfig, brandTagline: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Official WhatsApp Gateway Number
                      </label>
                      <input
                        type="text"
                        value={platformConfig.whatsappNumber}
                        onChange={(e) => setPlatformConfig({ ...platformConfig, whatsappNumber: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4] font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Sales Phone Helpline
                      </label>
                      <input
                        type="text"
                        value={platformConfig.salesPhone}
                        onChange={(e) => setPlatformConfig({ ...platformConfig, salesPhone: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Production Turnaround
                      </label>
                      <input
                        type="text"
                        value={platformConfig.turnaroundDays}
                        onChange={(e) => setPlatformConfig({ ...platformConfig, turnaroundDays: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Factory & Logistics Hub Address
                    </label>
                    <input
                      type="text"
                      value={platformConfig.factoryAddress}
                      onChange={(e) => setPlatformConfig({ ...platformConfig, factoryAddress: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0058D4]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white text-xs font-bold flex items-center gap-2 transition shadow-sm whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Platform Settings</span>
                </button>
              </form>

            </div>
          )}

        </main>
      </div>

      {/* =========================================================================
          MODAL: INSPECT ORDER & OFFICIAL FACTORY JOB TICKET / DELIVERY CHALLAN
         ========================================================================= */}
      {selectedOrderForInspect && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 text-slate-900 shadow-2xl relative my-8">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center font-bold text-[#0058D4] text-sm">
                  EP
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[#0058D4] font-bold uppercase tracking-wider block">
                    Factory Job Ticket & Delivery Challan
                  </span>
                  <h3 className="text-base font-extrabold text-[#041238]">
                    Order #{selectedOrderForInspect.id}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrderForInspect(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#041238] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="py-4 space-y-4 text-xs">
              
              {/* Customer Info Box */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Client / Enterprise</span>
                  <p className="font-bold text-[#041238] text-sm mt-0.5">{selectedOrderForInspect.company}</p>
                  <p className="text-slate-600">{selectedOrderForInspect.contactName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Contact Channels</span>
                  <p className="text-slate-600 mt-0.5">{selectedOrderForInspect.email}</p>
                  <p className="text-slate-700 font-mono">{selectedOrderForInspect.phone}</p>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Shipping Logistics Corridor</span>
                  <p className="text-slate-700">{selectedOrderForInspect.shippingAddress}, {selectedOrderForInspect.city}, {selectedOrderForInspect.country}</p>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#041238] text-sm">{selectedOrderForInspect.productName}</span>
                  <span className="font-mono font-bold text-[#0058D4] text-sm">
                    {selectedOrderForInspect.quantity.toLocaleString()} units
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                  <div>
                    <span className="block text-[10px] text-slate-400">Dimensions:</span>
                    <span className="text-slate-800 font-mono">{selectedOrderForInspect.dimensions}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Surface Finish:</span>
                    <span className="text-slate-800 capitalize">{selectedOrderForInspect.finish}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Artwork File:</span>
                    <span className="text-slate-800 truncate block">{selectedOrderForInspect.artworkName || 'Standard Die'}</span>
                  </div>
                </div>
              </div>

              {/* Order Channel & Quantity */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Order Channel</span>
                  <span className="text-xs font-bold text-emerald-700">{selectedOrderForInspect.paymentStatus}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Quantity</span>
                  <span className="text-lg font-black text-[#041238] font-mono">
                    {selectedOrderForInspect.quantity.toLocaleString()} pcs
                  </span>
                </div>
              </div>

              {/* Status Update Control */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
                <span className="font-bold text-[#011C6B]">Advance Stage in Factory:</span>
                <select
                  value={selectedOrderForInspect.status}
                  onChange={(e) => handleUpdateOrderStatus(selectedOrderForInspect.id, e.target.value as any)}
                  className="bg-white border border-slate-200 text-xs font-bold text-[#041238] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0058D4]"
                >
                  <option value="Pending CAD Proof">Pending CAD Proof</option>
                  <option value="In Production">In Production</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <a
                href={`https://wa.me/${selectedOrderForInspect.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum ${selectedOrderForInspect.contactName}! Executive Packs factory ki taraf se aap ka Job Ticket #${selectedOrderForInspect.id} (${selectedOrderForInspect.quantity.toLocaleString()} pcs ${selectedOrderForInspect.productName}) status update: "${selectedOrderForInspect.status}". Mazeed kisi inquiry ke liye hum hazir hain.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Notify Client on WhatsApp</span>
              </a>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Print Job Slip</span>
                </button>
                <button
                  onClick={() => handleDeleteOrder(selectedOrderForInspect.id)}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition whitespace-nowrap shrink-0"
                >
                  Delete
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CREATE MANUAL ORDER
         ========================================================================= */}
      {showCreateOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 text-slate-900 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono text-[#0058D4] font-bold uppercase tracking-wider block">
                  New Production Batch
                </span>
                <h3 className="text-base font-extrabold text-[#041238]">Create Manual Wholesale Order</h3>
              </div>
              <button onClick={() => setShowCreateOrderModal(false)} className="text-slate-400 hover:text-[#041238]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                const qty = parseInt(fd.get('quantity') as string) || 1000;
                const newOrder: B2BOrder = {
                  id: `EP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
                  createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
                  company: (fd.get('company') as string) || 'Client Enterprise',
                  contactName: (fd.get('contactName') as string) || 'Manager',
                  email: (fd.get('email') as string) || 'client@business.pk',
                  phone: (fd.get('phone') as string) || '+92 331 4444855',
                  shippingAddress: (fd.get('shippingAddress') as string) || 'Industrial Area Delivery',
                  city: (fd.get('city') as string) || 'Lahore',
                  country: 'Pakistan',
                  productId: (fd.get('productId') as string) || products[0].id,
                  productName: products.find(p => p.id === fd.get('productId'))?.name || products[0].name,
                  quantity: qty,
                  dimensions: (fd.get('dimensions') as string) || 'Standard 300×200×100mm',
                  finish: (fd.get('finish') as any) || 'kraft',
                  status: 'In Production',
                  paymentStatus: 'Confirmed on WhatsApp',
                  artworkName: 'cad_dieline_spec.ai',
                };

                const updated = [newOrder, ...orders];
                setOrders(updated);
                if (typeof window !== 'undefined') {
                  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
                }
                setShowCreateOrderModal(false);
                flashToast(`Job Ticket #${newOrder.id} logged in production floor!`);
              }}
              className="space-y-4 pt-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Company / Brand Name</label>
                  <input
                    name="company"
                    required
                    placeholder="e.g. Gourmet Foods Lahore"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Contact Person</label>
                  <input
                    name="contactName"
                    required
                    placeholder="e.g. Tariq Mehmood"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">WhatsApp / Phone</label>
                  <input
                    name="phone"
                    required
                    defaultValue="+92 3"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Destination City</label>
                  <select
                    name="city"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  >
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Sialkot">Sialkot</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Packaging Line</label>
                <select
                  name="productId"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.categoryLabel})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Quantity (pcs)</label>
                  <input
                    name="quantity"
                    type="number"
                    defaultValue={2500}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Box Size / Dieline</label>
                  <input
                    name="dimensions"
                    type="text"
                    defaultValue="300×200×100mm"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Surface Finish</label>
                  <select
                    name="finish"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  >
                    <option value="kraft">Natural Kraft</option>
                    <option value="goldfoil">Gold Foil Stamped</option>
                    <option value="black">Matte Black</option>
                    <option value="white">Gloss White</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Delivery Address</label>
                <input
                  name="shippingAddress"
                  placeholder="Street / Industrial Plot address"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateOrderModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold shadow-xs whitespace-nowrap shrink-0"
                >
                  Dispatch to Floor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: EDIT PRODUCT LINE
         ========================================================================= */}
      {showEditProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 text-slate-900 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-base font-extrabold text-[#041238]">
                {isAddingNewProduct ? 'Add New Packaging Line' : `Edit: ${editingProduct.name}`}
              </h3>
              <button onClick={() => setShowEditProductModal(false)} className="text-slate-400 hover:text-[#041238]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveProduct(editingProduct);
              }}
              className="space-y-4 pt-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Product Title</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. Custom Window Pastry Box"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-[#0058D4]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Packaging Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const catId = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        category: catId,
                        categoryLabel: CATEGORY_LABELS[catId] || catId,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-[#0058D4]"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Turnaround Lead Time</label>
                  <input
                    type="text"
                    value={editingProduct.leadTime}
                    onChange={(e) => setEditingProduct({ ...editingProduct, leadTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Minimum Order Qty (pcs)</label>
                  <input
                    type="number"
                    value={editingProduct.moq}
                    onChange={(e) => setEditingProduct({ ...editingProduct, moq: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-700">Box Photo (Upload or Image URL)</label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0058D4] hover:underline cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3 h-3" />
                    <span>Upload from Computer</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !editingProduct) return;
                        const uploaded = await uploadAdminMediaFile(file, false);
                        setEditingProduct({ ...editingProduct, image: uploaded.url });
                        flashToast('Box photo uploaded & attached!');
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={editingProduct.image} alt={editingProduct.name || 'Preview'} className="w-full h-full object-cover" />
                  </div>
                  <input
                    type="text"
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-[#0058D4]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditProductModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white font-bold whitespace-nowrap shrink-0"
                >
                  Save to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
