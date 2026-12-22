"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import type { BrandNotice, Product, QueueStatus } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { PWAInstallBanner } from "@/components/layout/PWAInstallBanner";
import { SearchBar } from "@/components/home/SearchBar";
import { BrandTabs } from "@/components/home/BrandTabs";
import { CategoryTabs } from "@/components/home/CategoryTabs";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { QueueStatusBanner } from "@/components/home/QueueStatusBanner";
import { ProductGrid } from "@/components/home/ProductGrid";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { useDebounce } from "@/hooks/useDebounce";
import { useMounted } from "@/hooks/useMounted";
import {
  APP_NAME,
  DEFAULT_CATEGORIES,
  WHATSAPP_NUMBER,
} from "@/lib/constants";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";

const ProductSheet = dynamic(
  () =>
    import("@/components/product/ProductSheet").then((m) => m.ProductSheet),
  { ssr: false }
);
const CartCheckoutModal = dynamic(
  () =>
    import("@/components/cart/CartCheckoutModal").then(
      (m) => m.CartCheckoutModal
    ),
  { ssr: false }
);
const OutletSheet = dynamic(
  () => import("@/components/layout/OutletSheet").then((m) => m.OutletSheet),
  { ssr: false }
);
const FilterSheet = dynamic(
  () => import("@/components/layout/FilterSheet").then((m) => m.FilterSheet),
  { ssr: false }
);
const ProfileSheet = dynamic(
  () =>
    import("@/components/layout/ProfileSheet").then((m) => m.ProfileSheet),
  { ssr: false }
);

interface HomeClientProps {
  initialProducts: Product[];
  initialNotices?: BrandNotice[];
  initialQueue?: QueueStatus;
}

/**
 * Sat-set Direct Ordering Home:
 * Compact original hero banner + Search + Live Queue + Brand Tabs + Category Tabs + Instant Product Grid.
 * Zero bottom dock clutter — all nav lives in top header, checkout opens instantly as a modal pop-up.
 */
export function HomeClient({
  initialProducts,
  initialNotices = [],
  initialQueue,
}: HomeClientProps) {
  const mounted = useMounted();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [notices, setNotices] = useState<BrandNotice[]>(initialNotices);

  const selectedBrand = useUIStore((s) => s.selectedBrandFilter);
  const setBrandFilter = useUIStore((s) => s.setBrandFilter);
  const selectedCategory = useUIStore((s) => s.selectedCategory);
  const setCategory = useUIStore((s) => s.setCategory);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const sortBy = useUIStore((s) => s.sortBy);
  const promoOnly = useUIStore((s) => s.promoOnly);
  const setPromoOnly = useUIStore((s) => s.setPromoOnly);
  const newOnly = useUIStore((s) => s.newOnly);
  const setNewOnly = useUIStore((s) => s.setNewOnly);
  const resetAdvancedFilters = useUIStore((s) => s.resetAdvancedFilters);
  const setFilterSheetOpen = useUIStore((s) => s.setFilterSheetOpen);
  const openProductSheet = useUIStore((s) => s.openProductSheet);
  const setCartModalOpen = useUIStore((s) => s.setCartModalOpen);
  const addToast = useUIStore((s) => s.addToast);

  const cartItems = useCartStore((s) => s.items);
  const recentOrders = useCartStore((s) => s.recentOrders);
  const reorderRecent = useCartStore((s) => s.reorderRecent);
  const totalQty = mounted
    ? cartItems.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const subtotal = mounted
    ? cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
    : 0;

  const debouncedSearch = useDebounce(searchQuery, 180);
  const activeBrand = mounted ? selectedBrand : "All";
  const activeFilterCount =
    (promoOnly ? 1 : 0) + (newOnly ? 1 : 0) + (sortBy !== "popular" ? 1 : 0);

  // Quiet background revalidation
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const timer = window.setTimeout(() => {
      fetch("/api/products")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && Array.isArray(d)) {
            setProducts(d.filter((p: Product) => p.isActive));
          }
        })
        .catch(() => {});
      fetch("/api/notices")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && Array.isArray(d)) setNotices(d as BrandNotice[]);
        })
        .catch(() => {});
    }, 2500);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const visibleNotices = useMemo(() => {
    const active = notices.filter(
      (n) => n.isActive && (n.title.trim() || n.message.trim())
    );
    if (activeBrand === "All") return active;
    return active.filter((n) => n.brand === activeBrand);
  }, [notices, activeBrand]);

  const { categories, categoryCounts } = useMemo(() => {
    const brandScoped = products.filter(
      (p) => activeBrand === "All" || p.brand === activeBrand
    );
    const counts: Record<string, number> = { Semua: brandScoped.length };
    for (const p of brandScoped) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    const dynamicCats = Object.keys(counts).filter((c) => c !== "Semua");
    const ordered = [
      ...DEFAULT_CATEGORIES.filter((c) => dynamicCats.includes(c)),
      ...dynamicCats.filter((c) => !DEFAULT_CATEGORIES.includes(c)),
    ];
    return { categories: ["Semua", ...ordered], categoryCounts: counts };
  }, [products, activeBrand]);

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      // Smart global search: when typing a keyword, search across ALL brands automatically
      if (!q) {
        if (activeBrand !== "All" && p.brand !== activeBrand) return false;
        if (selectedCategory !== "Semua" && p.category !== selectedCategory)
          return false;
      }
      if (promoOnly && !(p.promoPrice && p.promoPrice < p.basePrice))
        return false;
      if (newOnly && !p.isNew) return false;
      if (q) {
        const hay =
          `${p.name} ${p.brand} ${p.category} ${p.description ?? ""}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    const getEff = (p: Product) =>
      p.promoPrice && p.promoPrice < p.basePrice ? p.promoPrice : p.basePrice;
    const getDisc = (p: Product) =>
      calcDiscountPercent(p.basePrice, p.promoPrice);

    if (sortBy === "price-asc")
      return [...list].sort((a, b) => getEff(a) - getEff(b));
    if (sortBy === "price-desc")
      return [...list].sort((a, b) => getEff(b) - getEff(a));
    if (sortBy === "discount")
      return [...list].sort((a, b) => getDisc(b) - getDisc(a));
    return list;
  }, [
    products,
    activeBrand,
    selectedCategory,
    promoOnly,
    newOnly,
    debouncedSearch,
    sortBy,
  ]);

  const handleResetFilters = useCallback(() => {
    setBrandFilter("All");
    setCategory("Semua");
    setSearchQuery("");
    resetAdvancedFilters();
  }, [setBrandFilter, setCategory, setSearchQuery, resetAdvancedFilters]);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StickyHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-28 space-y-phi-3">
        <PWAInstallBanner />

        {/* Compact Original Hero Banner (Immediate above-the-fold menu visibility) */}
        <section className="relative overflow-hidden rounded-[22px] bg-[#141714] text-[#F5F4EE] border border-line-strong">
          <div className="pointer-events-none absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-banner.webp"
              alt="Specialty iced coffee"
              className="h-full w-full object-cover object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111411] via-[#111411]/88 to-[#111411]/25" />
          </div>

          <div className="relative z-10 p-phi-3 sm:px-phi-4 sm:py-7 max-w-lg space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9E1C2]">
              {APP_NAME} · Jastip Kopi Samarinda
            </p>
            <h1 className="text-[26px] sm:text-[36px] font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F4EE]">
              Pesan kopi favorit,{" "}
              <span className="font-editorial italic font-normal text-[#D9E1C2]">
                langsung sat-set.
              </span>
            </h1>
            <p className="text-[12.5px] sm:text-[13.5px] text-[#B8BEB2] leading-relaxed">
              Pilih menu, atur es &amp; gula, lalu kirim order langsung ke
              WhatsApp Kak Ikyy.
            </p>
          </div>
        </section>

        {/* Compact Live Queue Strip */}
        <QueueStatusBanner initialQueue={initialQueue} variant="compact" />

        {/* Search + Filter */}
        <section className="space-y-2">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onOpenFilter={() => setFilterSheetOpen(true)}
            activeFilterCount={activeFilterCount}
          />

          {(promoOnly || newOnly || sortBy !== "popular") && (
            <div className="flex flex-wrap items-center gap-2">
              {promoOnly && (
                <button
                  type="button"
                  onClick={() => setPromoOnly(false)}
                  className="inline-flex items-center gap-1 rounded-full bg-roast text-canvas px-3 py-1 text-[11.5px] font-semibold"
                >
                  <Tag className="h-3 w-3" />
                  <span>Promo</span>
                  <X className="h-3 w-3 ml-0.5" />
                </button>
              )}
              {newOnly && (
                <button
                  type="button"
                  onClick={() => setNewOnly(false)}
                  className="inline-flex items-center gap-1 rounded-full bg-sage text-canvas px-3 py-1 text-[11.5px] font-semibold"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Menu Baru</span>
                  <X className="h-3 w-3 ml-0.5" />
                </button>
              )}
              {sortBy !== "popular" && (
                <button
                  type="button"
                  onClick={resetAdvancedFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-canvas-subtle border border-line-strong text-ink px-3 py-1 text-[11.5px] font-medium"
                >
                  <span>
                    Urut:{" "}
                    {sortBy === "price-asc"
                      ? "Termurah"
                      : sortBy === "price-desc"
                        ? "Termahal"
                        : "Diskon Terbesar"}
                  </span>
                  <X className="h-3 w-3 ml-0.5" />
                </button>
              )}
            </div>
          )}
        </section>

        {/* 1-Tap "Pesan Lagi" Strip for Returning Customers */}
        {mounted && recentOrders.length > 0 && !debouncedSearch.trim() && (
          <section aria-label="Pesan lagi" className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-sage font-semibold inline-flex items-center gap-1.5">
              <RotateCcw className="h-3 w-3" />
              Pesan Lagi (1-Tap)
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-phi-3 px-phi-3 sm:mx-0 sm:px-0 py-0.5">
              {recentOrders.map((order) => {
                const firstItem = order.items[0];
                const extraCount = order.items.length - 1;
                const label = firstItem
                  ? `${firstItem.quantity}x ${firstItem.name}${extraCount > 0 ? ` +${extraCount} lainnya` : ""}`
                  : `${order.totalItems} item`;
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => {
                      const ok = reorderRecent(order.id);
                      if (ok) {
                        addToast({
                          title: "Pesanan dimasukkan kembali",
                          description: label,
                          variant: "success",
                        });
                        setCartModalOpen(true);
                      }
                    }}
                    className="shrink-0 rounded-full bg-canvas-elevated border border-line hover:border-sage/50 px-3.5 py-2 flex items-center gap-2.5 text-left active:scale-[0.98] transition-all"
                  >
                    <span className="text-[12px] font-semibold text-ink max-w-[200px] truncate">
                      {label}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-sage shrink-0">
                      {formatRupiah(order.subtotal)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Instant Brand + Category Tabs + Direct Product Grid */}
        <section id="menu-section" className="space-y-phi-2">
          <BrandTabs selected={activeBrand} onChange={setBrandFilter} />

          {visibleNotices.length > 0 && (
            <div className="space-y-2">
              {visibleNotices.map((notice) => (
                <BrandNoticeBanner
                  key={notice.brand}
                  notice={notice}
                  compact={activeBrand === "All" && visibleNotices.length > 1}
                />
              ))}
            </div>
          )}

          <CategoryTabs
            categories={categories}
            selected={selectedCategory}
            onChange={setCategory}
            counts={categoryCounts}
          />

          <div className="flex items-center justify-between pt-1">
            <div>
              <h2 className="text-[19px] sm:text-[22px] font-bold tracking-[-0.025em] text-ink">
                {debouncedSearch.trim()
                  ? `Hasil “${debouncedSearch.trim()}”`
                  : activeBrand === "All"
                    ? "Semua Menu"
                    : activeBrand}
              </h2>
              <p className="text-[11px] text-ink-tertiary">
                Ketuk <span className="font-semibold text-ink">+</span> untuk tambah cepat · ketuk kartu untuk atur es &amp; gula
              </p>
            </div>
            <span className="font-mono text-[11px] font-semibold text-ink-secondary shrink-0">
              {filteredProducts.length} menu
            </span>
          </div>

          <ProductGrid
            products={filteredProducts}
            isLoading={!mounted}
            onSelectProduct={openProductSheet}
            onResetFilters={handleResetFilters}
          />
        </section>

        {/* Minimal Footer */}
        <footer className="pt-phi-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-secondary">
          <span className="font-mono text-[11px] text-ink-tertiary">
            © {new Date().getFullYear()} {APP_NAME} · Samarinda
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/info"
              className="font-semibold text-ink hover:text-sage transition-colors"
            >
              Cara Kerja &amp; FAQ
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-sage hover:underline"
            >
              <span>WhatsApp</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </footer>
      </main>

      {/* Sat-Set Floating Cart Pill (bottom-right, opens Checkout Modal Pop-up directly) */}
      {totalQty > 0 && (
        <div className="fixed bottom-phi-3 right-phi-3 z-40 safe-bottom">
          <button
            type="button"
            onClick={() => setCartModalOpen(true)}
            className="h-12 pl-2.5 pr-4 rounded-full bg-sage text-canvas shadow-float hover:bg-sage-hover active:scale-95 transition-all inline-flex items-center gap-2.5"
          >
            <span className="h-7 min-w-[28px] px-1.5 rounded-full bg-canvas text-ink font-mono text-[11.5px] font-bold flex items-center justify-center">
              {totalQty}
            </span>
            <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            <span className="font-mono text-[13px] font-bold tabular-nums">
              {formatRupiah(subtotal)}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[12px] font-semibold border-l border-canvas/25 pl-2">
              Pesan
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* All Pop-up Modals */}
      <ProductSheet notices={notices} />
      <CartCheckoutModal notices={notices} />
      <OutletSheet />
      <FilterSheet />
      <ProfileSheet />
    </div>
  );
}
