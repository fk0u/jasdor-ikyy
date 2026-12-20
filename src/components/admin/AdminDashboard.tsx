"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coffee,
  Download,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  PackageCheck,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import type { BrandName, Product } from "@/types";
import { BRANDS, FALLBACK_COFFEE_IMAGE } from "@/lib/constants";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import type { ProductFormOutput } from "@/lib/validation";
import { useUIStore } from "@/store/useUIStore";
import { ProductFormModal } from "./ProductFormModal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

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
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [readOnlyWarning, setReadOnlyWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addToast = useUIStore((s) => s.addToast);

  const authHeaders = {
    "Content-Type": "application/json",
    "x-admin-password": adminPassword,
  };

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const promo = products.filter(
      (p) => p.promoPrice && p.promoPrice < p.basePrice
    ).length;
    const brands = new Set(products.map((p) => p.brand)).size;
    return { total, active, promo, brands };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (brandFilter !== "All" && p.brand !== brandFilter) return false;
      if (q) {
        return `${p.name} ${p.brand} ${p.category}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [products, search, brandFilter]);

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

      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (data.warning) {
        setReadOnlyWarning(data.warning);
      }

      setModalOpen(false);
      setEditing(null);
      addToast({
        title: existingId ? "Produk diperbarui" : "Produk ditambahkan",
        description: values.name,
        variant: "success",
      });
    } catch {
      addToast({
        title: "Terjadi kesalahan jaringan",
        variant: "error",
      });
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

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Hapus permanen "${product.name}" dari katalog?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(product.id)}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        addToast({
          title: "Gagal menghapus produk",
          description: data.error,
          variant: "error",
        });
        return;
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (data.warning) setReadOnlyWarning(data.warning);
      addToast({
        title: "Produk dihapus",
        description: product.name,
        variant: "info",
      });
    } catch {
      addToast({ title: "Gagal terhubung ke server", variant: "error" });
    }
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

      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (data.warning) setReadOnlyWarning(data.warning);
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

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 glass border-b border-white/[0.08] safe-top">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="h-9 w-9 rounded-[11px] bg-obsidian-800 border border-white/[0.09] flex items-center justify-center text-ink-secondary hover:text-gold-light transition-colors shrink-0"
              aria-label="Kembali ke beranda"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="font-serif text-[18px] font-semibold gold-text leading-none truncate">
                Admin Catalog
              </p>
              <p className="text-[11px] text-ink-secondary mt-1 leading-none">
                Kelola menu, promo, urutan & JSON
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportJSON}
              className="hidden sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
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

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 space-y-6 safe-bottom">
        {/* Read-only warning (Vercel) */}
        {readOnlyWarning && (
          <div className="rounded-[16px] bg-gold/10 border border-gold/30 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-gold-light shrink-0 mt-0.5" />
            <div className="flex-1 text-[13px] text-ink-secondary leading-relaxed">
              <p className="font-semibold text-gold-light">Catatan Penyimpanan</p>
              <p className="mt-0.5">{readOnlyWarning}</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: "Total Produk",
              value: stats.total,
              icon: Coffee,
              tone: "text-gold-light",
            },
            {
              label: "Produk Aktif",
              value: stats.active,
              icon: PackageCheck,
              tone: "text-success",
            },
            {
              label: "Sedang Promo",
              value: stats.promo,
              icon: Tag,
              tone: "text-danger-soft",
            },
            {
              label: "Total Brand",
              value: stats.brands,
              icon: CheckCircle2,
              tone: "text-ink",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-[18px] bg-obsidian-800/85 border border-white/[0.08] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[11.5px] font-medium text-ink-secondary">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-[26px] font-bold text-ink leading-none tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-[12px] bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                  <Icon className={cn("h-5 w-5", stat.tone)} />
                </div>
              </div>
            );
          })}
        </section>

        {/* Action Bar */}
        <section className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-tertiary" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk atau kategori..."
              className="w-full h-11 rounded-[13px] bg-obsidian-800 border border-white/[0.09] pl-10 pr-4 text-[13.5px] text-ink placeholder:text-ink-tertiary focus:outline-none focus:border-gold/55"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportJSON}
              className="sm:hidden"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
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

        {/* Brand Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(["All", ...BRANDS.map((b) => b.name)] as (BrandName | "All")[]).map(
            (b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrandFilter(b)}
                className={cn(
                  "shrink-0 h-8 px-3.5 rounded-full text-[12px] font-medium border transition-colors",
                  brandFilter === b
                    ? "bg-gold/15 text-gold-light border-gold/45"
                    : "bg-obsidian-800 text-ink-secondary border-white/[0.08] hover:text-ink"
                )}
              >
                {b === "All" ? "Semua Brand" : b}
              </button>
            )
          )}
        </div>

        {/* Product List */}
        <section className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-[20px] bg-obsidian-800/60 border border-white/[0.07] py-14 text-center text-sm text-ink-secondary">
              Tidak ada produk yang cocok dengan filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {filtered.map((product) => {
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
                      "rounded-[18px] bg-obsidian-800/85 border p-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5 transition-colors",
                      product.isActive
                        ? "border-white/[0.08]"
                        : "border-white/[0.05] opacity-65"
                    )}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="h-16 w-16 rounded-[13px] overflow-hidden bg-obsidian-700 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              FALLBACK_COFFEE_IMAGE;
                          }}
                          className="h-full w-full object-cover"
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
                        <h3 className="mt-1 text-[15px] font-semibold text-ink truncate">
                          {product.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px]">
                          <span className="font-bold text-ink tabular-nums">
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
                              <span className="text-success font-medium">
                                -{discount}%
                              </span>
                            </>
                          )}
                          <span className="text-ink-tertiary text-[11px]">
                            · Urutan #{product.sortOrder ?? "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/[0.06]">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleActive(product)}
                        title={
                          product.isActive
                            ? "Nonaktifkan produk"
                            : "Aktifkan produk"
                        }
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
                        variant="secondary"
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
                        onClick={() => handleDelete(product)}
                        aria-label={`Hapus ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <ProductFormModal
        isOpen={modalOpen}
        editingProduct={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSaveProduct}
      />
    </div>
  );
}
