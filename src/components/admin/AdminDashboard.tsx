"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Cloud,
  Coffee,
  Copy,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  HardDrive,
  LogOut,
  Megaphone,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type { BrandName, Product } from "@/types";
import {
  BRANDS,
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  isCutoutImage,
} from "@/lib/constants";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import type { ProductFormOutput } from "@/lib/validation";
import { useUIStore } from "@/store/useUIStore";
import { ProductFormModal } from "./ProductFormModal";
import { BrandNoticesPanel } from "./BrandNoticesPanel";
import { QueueControlPanel } from "./QueueControlPanel";
import { ScraperPanel } from "./ScraperPanel";
import { AdminQuickBar } from "./AdminQuickBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LazyImage } from "@/components/ui/LazyImage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "active" | "inactive" | "promo" | "new";
type AdminSort = "order" | "name" | "price-asc" | "price-desc" | "discount";
type StorageMode = "redis" | "file" | "readonly";

const PAGE_SIZE = 24;

interface AdminDashboardProps {
  initialProducts: Product[];
  adminPassword: string;
  onLogout: () => void;
}

export function AdminDashboard({
  initialProducts,
  adminPassword,
  onLogout,
}: AdminDashboardProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState<BrandName | "All">("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<AdminSort>("order");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [activeSection, setActiveSection] = useState<
    "catalog" | "notices" | "queue" | "scraper"
  >("catalog");
  const [activeNoticeCount, setActiveNoticeCount] = useState(3);
  const [liveQueueCount, setLiveQueueCount] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [storageMode, setStorageMode] = useState<StorageMode>("file");
  const [runtimeName, setRuntimeName] = useState<string>("node");
  const [readOnlyWarning, setReadOnlyWarning] = useState<string | null>(null);
  const [showDbGuide, setShowDbGuide] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "danger" | "warning" | "info";
    action: (() => Promise<void>) | null;
  }>({
    open: false,
    title: "",
    description: "",
    confirmLabel: "Konfirmasi",
    variant: "danger",
    action: null,
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const addToast = useUIStore((s) => s.addToast);

  const authHeaders = useMemo(
    () => ({
      "Content-Type": "application/json",
      "x-admin-password": adminPassword,
    }),
    [adminPassword]
  );

  // Fetch live storage status on mount
  useEffect(() => {
    fetch("/api/admin/status", { headers: authHeaders, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storageMode) {
          setStorageMode(data.storageMode as StorageMode);
          setRuntimeName(String(data.runtime || "node"));
          if (data.storageMode === "readonly") {
            setReadOnlyWarning(
              "Server berjalan di mode read-only (Vercel/Netlify tanpa Upstash Redis). Tambahkan env UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN agar perubahan tersimpan permanen di cloud, atau gunakan tombol Export JSON."
            );
          }
        }
      })
      .catch(() => {
        // ignore offline errors
      });
  }, [authHeaders]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const promo = products.filter(
      (p) => p.promoPrice && p.promoPrice < p.basePrice
    ).length;
    const inactive = total - active;
    const brandBreakdown = BRANDS.map((b) => {
      const items = products.filter((p) => p.brand === b.name);
      const promoCount = items.filter(
        (p) => p.promoPrice && p.promoPrice < p.basePrice
      ).length;
      return {
        ...b,
        count: items.length,
        promoCount,
        pct: total > 0 ? Math.round((items.length / total) * 100) : 0,
      };
    });
    return { total, active, promo, inactive, brandBreakdown };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (brandFilter !== "All" && p.brand !== brandFilter) return false;
      const isPromo = Boolean(p.promoPrice && p.promoPrice < p.basePrice);
      if (statusFilter === "active" && !p.isActive) return false;
      if (statusFilter === "inactive" && p.isActive) return false;
      if (statusFilter === "promo" && !isPromo) return false;
      if (statusFilter === "new" && !p.isNew) return false;
      if (q) {
        return `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q);
      }
      return true;
    });

    const getEff = (p: Product) =>
      p.promoPrice && p.promoPrice < p.basePrice ? p.promoPrice : p.basePrice;
    const getDisc = (p: Product) =>
      calcDiscountPercent(p.basePrice, p.promoPrice);

    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name, "id"));
    if (sortBy === "price-asc") return [...list].sort((a, b) => getEff(a) - getEff(b));
    if (sortBy === "price-desc") return [...list].sort((a, b) => getEff(b) - getEff(a));
    if (sortBy === "discount") return [...list].sort((a, b) => getDisc(b) - getDisc(a));
    return list;
  }, [products, search, brandFilter, statusFilter, sortBy]);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [search, brandFilter, statusFilter, sortBy]);

  const refreshProducts = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        setProducts((await res.json()) as Product[]);
        addToast({ title: "Data katalog disegarkan", variant: "info" });
      }
    } catch {
      addToast({
        title: "Gagal memuat ulang",
        description: "Periksa koneksi internet kamu.",
        variant: "error",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const applyResponseMeta = (data: {
    products?: Product[];
    storageMode?: StorageMode;
    warning?: string;
  }) => {
    if (Array.isArray(data.products)) setProducts(data.products);
    if (data.storageMode) setStorageMode(data.storageMode);
    if (data.warning) setReadOnlyWarning(data.warning);
  };

  const handleSaveProduct = async (
    values: ProductFormOutput,
    existingId?: string
  ) => {
    try {
      const url = existingId
        ? `/api/products/${encodeURIComponent(existingId)}`
        : "/api/products";
      const method = existingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        addToast({
          title: "Gagal menyimpan produk",
          description: data.error || "Periksa kembali input.",
          variant: "error",
        });
        return;
      }

      applyResponseMeta(data);
      setModalOpen(false);
      setEditing(null);
      addToast({
        title: existingId ? "Produk diperbarui" : "Produk ditambahkan",
        description: values.name,
        variant: "success",
      });
    } catch {
      addToast({ title: "Terjadi kesalahan jaringan", variant: "error" });
    }
  };

  const handleToggleActive = async (product: Product) => {
    await handleSaveProduct(
      {
        id: product.id,
        brand: product.brand,
        category: product.category,
        name: product.name,
        description: product.description ?? "",
        image: product.image,
        basePrice: product.basePrice,
        promoPrice: product.promoPrice,
        largePriceDelta: product.largePriceDelta ?? 5000,
        isActive: !product.isActive,
        isNew: Boolean(product.isNew),
        availableSizes: product.availableSizes,
        hasTemperature: product.hasTemperature,
        hasSugarLevel: product.hasSugarLevel ?? true,
        sortOrder: product.sortOrder ?? 100,
      },
      product.id
    );
  };

  const handleDuplicate = async (product: Product) => {
    await handleSaveProduct({
      brand: product.brand,
      category: product.category,
      name: `${product.name} (Copy)`,
      description: product.description ?? "",
      image: product.image,
      basePrice: product.basePrice,
      promoPrice: product.promoPrice,
      largePriceDelta: product.largePriceDelta ?? 5000,
      isActive: false,
      isNew: false,
      availableSizes: product.availableSizes,
      hasTemperature: product.hasTemperature,
      hasSugarLevel: product.hasSugarLevel ?? true,
      sortOrder: (product.sortOrder ?? 100) + 1,
    });
  };

  const openConfirm = (
    title: string,
    description: string,
    confirmLabel: string,
    variant: "danger" | "warning" | "info",
    action: () => Promise<void>
  ) => {
    setConfirmState({ open: true, title, description, confirmLabel, variant, action });
  };

  const runConfirm = async () => {
    if (!confirmState.action) return;
    setConfirmLoading(true);
    try {
      await confirmState.action();
    } finally {
      setConfirmLoading(false);
      setConfirmState((prev) => ({ ...prev, open: false, action: null }));
    }
  };

  const requestDelete = (product: Product) => {
    openConfirm(
      "Hapus Produk?",
      `"${product.name}" (${product.brand}) akan dihapus dari katalog.`,
      "Hapus",
      "danger",
      async () => {
        const res = await fetch(
          `/api/products/${encodeURIComponent(product.id)}`,
          { method: "DELETE", headers: authHeaders }
        );
        const data = await res.json();
        if (!res.ok) {
          addToast({ title: "Gagal menghapus", description: data.error, variant: "error" });
          return;
        }
        applyResponseMeta(data);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(product.id);
          return next;
        });
        addToast({ title: "Produk dihapus", description: product.name, variant: "info" });
      }
    );
  };

  const runBulkAction = async (mode: "activate" | "deactivate" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const execute = async () => {
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ action: "bulk", mode, ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast({ title: "Aksi massal gagal", description: data.error, variant: "error" });
        return;
      }
      applyResponseMeta(data);
      setSelectedIds(new Set());
      addToast({
        title: "Aksi massal berhasil",
        description: `${ids.length} produk diperbarui.`,
        variant: "success",
      });
    };

    if (mode === "delete") {
      openConfirm(
        `Hapus ${ids.length} Produk?`,
        "Seluruh produk yang dipilih akan dihapus dari katalog sekaligus.",
        "Hapus Semua",
        "danger",
        execute
      );
    } else {
      await execute();
    }
  };

  const handleResetSeed = () => {
    openConfirm(
      "Reset ke Data Bawaan?",
      "Semua perubahan katalog akan dikembalikan ke 286 menu bawaan awal (products.json). Pastikan sudah Export JSON jika perlu cadangan.",
      "Reset Sekarang",
      "warning",
      async () => {
        const res = await fetch("/api/products/import", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ action: "reset" }),
        });
        const data = await res.json();
        if (!res.ok) {
          addToast({ title: "Reset gagal", description: data.error, variant: "error" });
          return;
        }
        applyResponseMeta(data);
        addToast({
          title: "Katalog di-reset",
          description: `${data.count} produk bawaan dimuat ulang.`,
          variant: "gold",
        });
      }
    );
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(products, null, 2) + "\n"], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products-ikyy-jasdor-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({
      title: "Export JSON berhasil",
      description: `${products.length} produk diunduh.`,
      variant: "gold",
    });
  };

  const handleCopyJSON = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(products, null, 2));
      addToast({
        title: "JSON disalin ke clipboard",
        description: `${products.length} produk siap ditempel ke repo.`,
        variant: "gold",
      });
    } catch {
      addToast({ title: "Gagal menyalin JSON", variant: "error" });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(parsed),
      });
      const data = await res.json();

      if (!res.ok) {
        addToast({
          title: "Import JSON gagal",
          description: data.error || "Format file tidak valid.",
          variant: "error",
        });
        return;
      }

      applyResponseMeta(data);
      addToast({
        title: "Import JSON berhasil",
        description: `${data.count} produk dimuat ke katalog.`,
        variant: "success",
      });
    } catch {
      addToast({
        title: "File JSON tidak valid",
        description: "Pastikan isi file sesuai struktur products.json.",
        variant: "error",
      });
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleProducts = filtered.slice(0, visibleLimit);
  const storageBadge =
    storageMode === "redis"
      ? { label: "Cloud Redis Aktif", icon: Cloud, tone: "bg-success-soft text-success border-success/25" }
      : storageMode === "file"
        ? { label: "File JSON Lokal", icon: HardDrive, tone: "bg-espresso-soft text-espresso border-espresso/20" }
        : { label: "Read-Only Serverless", icon: AlertTriangle, tone: "bg-gold-soft text-[#7B590F] border-gold/40" };
  const StorageIcon = storageBadge.icon;

  const handleRestoreAllInactive = async () => {
    const inactive = products.filter((p) => !p.isActive);
    if (inactive.length === 0) return;
    const updated = products.map((p) =>
      p.isActive ? p : { ...p, isActive: true }
    );
    try {
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ products: updated }),
      });
      if (!res.ok) {
        addToast({ title: "Gagal mengaktifkan menu", variant: "error" });
        return;
      }
      setProducts(updated);
      addToast({
        title: `${inactive.length} menu kembali tersedia`,
        description: "Semua menu habis sudah diaktifkan kembali.",
        variant: "success",
      });
    } catch {
      addToast({ title: "Koneksi gagal", variant: "error" });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-cream">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 glass-light border-b border-ink/[0.06] safe-top">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="h-10 w-10 rounded-full bg-white border border-ink/[0.08] shadow-sm flex items-center justify-center text-ink hover:border-espresso/35 transition-colors shrink-0"
              aria-label="Kembali ke beranda"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </Link>
            <div className="min-w-0">
              <p className="font-serif text-[20px] font-bold text-ink leading-none truncate">
                Admin Studio
              </p>
              <p className="text-[11px] text-ink-secondary mt-0.5 leading-none">
                {stats.total} menu · {stats.active} aktif · {runtimeName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowDbGuide(true)}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition-colors",
                storageBadge.tone
              )}
            >
              <StorageIcon className="h-3.5 w-3.5" />
              <span>{storageBadge.label}</span>
            </button>

            <Button
              variant="secondary"
              size="icon"
              onClick={refreshProducts}
              aria-label="Segarkan data"
              className="h-9 w-9"
            >
              <RefreshCw
                className={cn("h-4 w-4", isRefreshing && "animate-spin")}
              />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-ink-secondary hover:text-danger"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 space-y-6 pb-28 safe-bottom">
        {/* Read-only serverless notice */}
        {readOnlyWarning && (
          <div className="rounded-[22px] bg-gold-soft border border-gold/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-[#7B590F] shrink-0 mt-0.5" />
              <div className="text-[12.5px] text-[#5C4209] leading-relaxed">
                <p className="font-bold">Mode Serverless Terdeteksi</p>
                <p className="mt-0.5">{readOnlyWarning}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="dark"
              onClick={() => setShowDbGuide(true)}
              className="shrink-0 self-start sm:self-center"
            >
              <Database className="h-3.5 w-3.5 text-gold-light" />
              <span>Setup Cloud DB</span>
            </Button>
          </div>
        )}

        {/* Mobile-First Quick Action Bar (1-Tap Queue + Restore Stock + Add Menu) */}
        <AdminQuickBar
          adminPassword={adminPassword}
          inactiveCount={stats.inactive}
          onAddProduct={() => {
            setActiveSection("catalog");
            setEditing(null);
            setModalOpen(true);
          }}
          onRestoreAllInactive={handleRestoreAllInactive}
          onQueueCountSync={(count) => setLiveQueueCount(count)}
        />

        {/* Section Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-full bg-canvas-elevated border border-line p-1 shadow-sm w-fit">
          <button
            type="button"
            onClick={() => setActiveSection("catalog")}
            className={cn(
              "h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition-all",
              activeSection === "catalog"
                ? "bg-sage text-canvas shadow-sm"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <Coffee className="h-4 w-4" />
            <span>Katalog</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("queue")}
            className={cn(
              "h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition-all",
              activeSection === "queue"
                ? "bg-sage text-canvas shadow-sm"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <Users className="h-4 w-4" />
            <span>Antrian Live</span>
            {liveQueueCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-roast text-canvas font-mono text-[10.5px] font-bold flex items-center justify-center">
                {liveQueueCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("notices")}
            className={cn(
              "h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition-all",
              activeSection === "notices"
                ? "bg-sage text-canvas shadow-sm"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <Megaphone className="h-4 w-4" />
            <span>Info Brand</span>
            {activeNoticeCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-roast text-canvas font-mono text-[10.5px] font-bold flex items-center justify-center">
                {activeNoticeCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("scraper")}
            className={cn(
              "h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition-all",
              activeSection === "scraper"
                ? "bg-sage text-canvas shadow-sm"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <Globe className="h-4 w-4" />
            <span>Scrape Data</span>
          </button>
        </div>

        {activeSection === "scraper" ? (
          <ScraperPanel
            adminPassword={adminPassword}
            onStorageWarning={(w) => setReadOnlyWarning(w)}
          />
        ) : activeSection === "queue" ? (
          <QueueControlPanel
            adminPassword={adminPassword}
            onStorageWarning={(w) => setReadOnlyWarning(w)}
            onQueueChange={(q) => setLiveQueueCount(q.queueCount)}
          />
        ) : activeSection === "notices" ? (
          <BrandNoticesPanel
            adminPassword={adminPassword}
            onStorageWarning={(w) => setReadOnlyWarning(w)}
            onCountChange={(count) => setActiveNoticeCount(count)}
          />
        ) : (
          <>
        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: "Total Produk",
              value: stats.total,
              icon: Coffee,
              bg: "bg-espresso text-cream-50",
              iconBg: "bg-white/15 text-gold-light",
            },
            {
              label: "Produk Aktif",
              value: stats.active,
              icon: PackageCheck,
              bg: "bg-white text-ink border border-ink/[0.06]",
              iconBg: "bg-success-soft text-success",
            },
            {
              label: "Sedang Promo",
              value: stats.promo,
              icon: Tag,
              bg: "bg-white text-ink border border-ink/[0.06]",
              iconBg: "bg-roast-soft text-roast",
            },
            {
              label: "Nonaktif",
              value: stats.inactive,
              icon: CheckCircle2,
              bg: "bg-obsidian text-cream-50",
              iconBg: "bg-white/15 text-gold-light",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={cn(
                  "rounded-[24px] p-4 sm:p-5 shadow-card flex items-center justify-between gap-3",
                  stat.bg
                )}
              >
                <div>
                  <p className="text-[11.5px] font-medium opacity-70">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-[28px] font-extrabold leading-none tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "h-11 w-11 rounded-full flex items-center justify-center shrink-0",
                    stat.iconBg
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Brand Distribution Analytics Card */}
        <section className="rounded-[24px] bg-white border border-ink/[0.06] p-5 shadow-soft space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-ink">
              Distribusi Katalog per Brand
            </h2>
            <span className="text-[11.5px] font-semibold text-ink-tertiary">
              {BRANDS.length} Brand Terdaftar
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {stats.brandBreakdown.map((b) => (
              <div
                key={b.name}
                style={{ backgroundColor: b.tintBg }}
                className="rounded-[18px] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-ink truncate">
                    {b.name}
                  </span>
                  <span
                    style={{ color: b.accentHex }}
                    className="text-[12px] font-extrabold tabular-nums"
                  >
                    {b.count}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/70 overflow-hidden">
                  <div
                    style={{
                      width: `${Math.max(6, b.pct)}%`,
                      backgroundColor: b.accentHex,
                    }}
                    className="h-full rounded-full"
                  />
                </div>
                <p className="text-[11px] text-ink-secondary">
                  {b.pct}% katalog · {b.promoCount} promo
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Action Toolbar */}
        <section className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-1 gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-tertiary" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama produk, brand, atau kategori..."
                className="w-full h-11 rounded-full bg-white border border-ink/[0.08] shadow-sm pl-10 pr-4 text-[13.5px] text-ink placeholder:text-ink-tertiary focus:outline-none focus:border-espresso/50"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as AdminSort)}
              aria-label="Urutkan produk"
              className="h-11 rounded-full bg-white border border-ink/[0.08] shadow-sm px-4 text-[12.5px] font-semibold text-ink focus:outline-none focus:border-espresso/50"
            >
              <option value="order">Urutan Default</option>
              <option value="name">Nama A–Z</option>
              <option value="price-asc">Harga Termurah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="discount">Diskon Terbesar</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <Button variant="secondary" size="sm" onClick={handleCopyJSON}>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy JSON</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJSON}>
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleResetSeed}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Produk</span>
            </Button>
          </div>
        </section>

        {/* Brand & Status Filters */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(["All", ...BRANDS.map((b) => b.name)] as (BrandName | "All")[]).map(
              (b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrandFilter(b)}
                  className={cn(
                    "shrink-0 h-9 px-4 rounded-full text-[12px] font-semibold border transition-colors",
                    brandFilter === b
                      ? "bg-obsidian text-cream-50 border-obsidian"
                      : "bg-white text-ink-secondary border-ink/[0.08] hover:text-ink"
                  )}
                >
                  {b === "All" ? "Semua Brand" : b}
                </button>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "active", label: "Aktif" },
                  { id: "inactive", label: "Nonaktif" },
                  { id: "promo", label: "Promo" },
                  { id: "new", label: "Menu Baru" },
                ] as { id: StatusFilter; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={cn(
                    "shrink-0 h-8 px-3.5 rounded-full text-[11.5px] font-semibold border transition-colors",
                    statusFilter === s.id
                      ? "bg-espresso text-cream-50 border-espresso"
                      : "bg-cream-200/70 text-ink-secondary border-transparent hover:text-ink"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <p className="text-[12px] text-ink-tertiary font-medium">
              Menampilkan <strong className="text-ink">{visibleProducts.length}</strong> dari{" "}
              <strong className="text-ink">{filtered.length}</strong> menu
            </p>
          </div>
        </div>

        {/* Product List */}
        <section className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-ink/[0.06] py-14 text-center text-sm text-ink-secondary shadow-soft">
              Tidak ada produk yang cocok dengan filter saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {visibleProducts.map((product) => {
                const theme = getBrandTheme(product.brand);
                const selected = selectedIds.has(product.id);
                const hasPromo =
                  typeof product.promoPrice === "number" &&
                  product.promoPrice > 0 &&
                  product.promoPrice < product.basePrice;
                const discount = hasPromo
                  ? calcDiscountPercent(product.basePrice, product.promoPrice)
                  : 0;

                return (
                  <div
                    key={product.id}
                    className={cn(
                      "rounded-[22px] bg-white border p-3.5 shadow-soft flex flex-col sm:flex-row sm:items-center gap-3.5 transition-all",
                      selected
                        ? "border-espresso ring-2 ring-espresso/15"
                        : "border-ink/[0.06]",
                      !product.isActive && "opacity-65"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Bulk Select Checkbox */}
                      <button
                        type="button"
                        onClick={() => toggleSelect(product.id)}
                        aria-label={`Pilih ${product.name}`}
                        className={cn(
                          "h-6 w-6 rounded-[7px] border flex items-center justify-center shrink-0 transition-colors",
                          selected
                            ? "bg-espresso border-espresso text-white"
                            : "bg-cream-100 border-ink/20 hover:border-espresso/50"
                        )}
                      >
                        {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>

                      <div
                        style={{ backgroundColor: theme.tintBg }}
                        className="h-14 w-14 rounded-[15px] overflow-hidden shrink-0"
                      >
                        <LazyImage
                          src={product.image}
                          alt={product.name}
                          fallbackSrc={FALLBACK_COFFEE_IMAGE}
                          className={
                            isCutoutImage(product.image)
                              ? "object-contain p-1.5"
                              : "object-cover"
                          }
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="gold">{product.brand}</Badge>
                          <Badge variant="neutral">{product.category}</Badge>
                          {product.isNew && (
                            <Badge variant="new">
                              <Sparkles className="h-2.5 w-2.5" />
                              New
                            </Badge>
                          )}
                          {!product.isActive && (
                            <Badge variant="danger">Nonaktif</Badge>
                          )}
                        </div>
                        <h3 className="mt-1 text-[14.5px] font-bold text-ink truncate">
                          {product.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px]">
                          <span className="font-extrabold text-ink tabular-nums">
                            {formatRupiah(
                              hasPromo
                                ? (product.promoPrice as number)
                                : product.basePrice
                            )}
                          </span>
                          {hasPromo && (
                            <>
                              <span className="text-ink-tertiary line-through tabular-nums">
                                {formatRupiah(product.basePrice)}
                              </span>
                              <span className="text-success font-bold">
                                -{discount}%
                              </span>
                            </>
                          )}
                          <span className="text-ink-tertiary text-[11px]">
                            · #{product.sortOrder ?? "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-ink/[0.06]">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => handleDuplicate(product)}
                        title="Duplikat produk"
                        aria-label={`Duplikat ${product.name}`}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleActive(product)}
                      >
                        {product.isActive ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">Nonaktif</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">Aktifkan</span>
                          </>
                        )}
                      </Button>

                      <Button
                        variant="dark"
                        size="sm"
                        onClick={() => {
                          setEditing(product);
                          setModalOpen(true);
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5 text-gold-light" />
                        <span>Edit</span>
                      </Button>

                      <Button
                        variant="danger"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => requestDelete(product)}
                        aria-label={`Hapus ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}

              {visibleLimit < filtered.length && (
                <div className="flex justify-center pt-3">
                  <Button
                    variant="outline"
                    onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                  >
                    Muat {filtered.length - visibleLimit} Produk Lainnya
                  </Button>
                </div>
              )}
            </div>
          )}
        </section>
          </>
        )}
      </main>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="fixed bottom-4 inset-x-0 z-50 px-4 safe-bottom pointer-events-none"
          >
            <div className="mx-auto max-w-xl pointer-events-auto rounded-full bg-obsidian text-cream-50 border border-white/15 px-4 py-2.5 shadow-dock flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold pl-1 whitespace-nowrap">
                {selectedIds.size} dipilih
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="gold"
                  onClick={() => runBulkAction("activate")}
                >
                  Aktifkan
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => runBulkAction("deactivate")}
                >
                  Nonaktif
                </Button>
                <Button
                  size="icon"
                  variant="danger"
                  className="h-9 w-9"
                  onClick={() => runBulkAction("delete")}
                  aria-label="Hapus produk terpilih"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  aria-label="Batal pilih"
                  className="p-1.5 text-white/60 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cloud Database Setup Guide Modal */}
      <AnimatePresence>
        {showDbGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Status & Setup Database"
            className="fixed inset-0 z-[105] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDbGuide(false)}
              className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-lg rounded-[28px] bg-white p-6 shadow-dock space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="h-10 w-10 rounded-full bg-espresso text-gold-light flex items-center justify-center">
                    <Database className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-serif text-[20px] font-bold text-ink leading-none">
                      Status Database
                    </h3>
                    <p className="text-[11.5px] text-ink-secondary mt-1">
                      Driver aktif: <strong>{storageBadge.label}</strong> ({runtimeName})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDbGuide(false)}
                  className="h-8 w-8 rounded-full bg-cream-200 flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-[13px] text-ink-secondary leading-relaxed space-y-3">
                <p>
                  Backend aplikasi ini mendukung <strong>3 mode otomatis</strong> agar
                  tetap jalan di lokal, VPS, <strong>Vercel</strong>, maupun{" "}
                  <strong>Netlify</strong>:
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-ink">
                  <li>
                    <strong>Upstash Redis REST (Paling Disarankan untuk Vercel/Netlify)</strong>
                    : gratis di <code>console.upstash.com</code>. Tambahkan env berikut
                    di dashboard hosting lalu redeploy:
                  </li>
                </ol>
                <pre className="rounded-[16px] bg-obsidian text-cream-50 p-3.5 text-[11.5px] font-mono overflow-x-auto">
{`UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token_here
ADMIN_PASSWORD=password_rahasia`}
                </pre>
                <p>
                  2. <strong>File JSON Lokal</strong>: otomatis aktif saat dijalankan
                  di komputer lokal / VPS / Docker (`data/products.json`).
                </p>
                <p>
                  3. <strong>Read-Only Fallback</strong>: jika dideploy tanpa Redis,
                  katalog tetap 100% tampil normal untuk customer dari bundled seed,
                  dan admin bisa langsung <strong>Export / Copy JSON</strong>.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={() => setShowDbGuide(false)}>Mengerti</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ProductFormModal
        isOpen={modalOpen}
        editingProduct={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSaveProduct}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        isLoading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() =>
          setConfirmState((prev) => ({ ...prev, open: false, action: null }))
        }
      />
    </div>
  );
}
