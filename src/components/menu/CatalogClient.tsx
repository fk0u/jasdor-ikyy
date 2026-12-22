"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Sparkles, Star, Tag, X } from "lucide-react";
import type { BrandName, BrandNotice, Product } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { SearchBar } from "@/components/home/SearchBar";
import { BrandTabs } from "@/components/home/BrandTabs";
import { CategoryTabs } from "@/components/home/CategoryTabs";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { ProductGrid } from "@/components/home/ProductGrid";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useUIStore } from "@/store/useUIStore";
import { useDebounce } from "@/hooks/useDebounce";
import {
  BRANDS,
  DEFAULT_CATEGORIES,
  brandToSlug,
  getBrandTheme,
} from "@/lib/constants";
import { calcDiscountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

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

interface CatalogClientProps {
  initialProducts: Product[];
  initialNotices: BrandNotice[];
  lockedBrand?: BrandName;
}

export function CatalogClient({
  initialProducts,
  initialNotices,
  lockedBrand,
}: CatalogClientProps) {
  const [selectedBrand, setSelectedBrand] = useState<BrandName | "All">(
    lockedBrand ?? "All"
  );
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const sortBy = useUIStore((s) => s.sortBy);
  const promoOnly = useUIStore((s) => s.promoOnly);
  const setPromoOnly = useUIStore((s) => s.setPromoOnly);
  const newOnly = useUIStore((s) => s.newOnly);
  const setNewOnly = useUIStore((s) => s.setNewOnly);
  const resetAdvancedFilters = useUIStore((s) => s.resetAdvancedFilters);
  const setFilterSheetOpen = useUIStore((s) => s.setFilterSheetOpen);
  const openProductSheet = useUIStore((s) => s.openProductSheet);

  const debouncedSearch = useDebounce(searchQuery, 180);
  const activeBrand = lockedBrand ?? selectedBrand;
  const brandTheme = lockedBrand ? getBrandTheme(lockedBrand) : null;

  const activeFilterCount =
    (promoOnly ? 1 : 0) + (newOnly ? 1 : 0) + (sortBy !== "popular" ? 1 : 0);

  const visibleNotices = useMemo(() => {
    const active = initialNotices.filter(
      (n) => n.isActive && (n.title.trim() || n.message.trim())
    );
    if (activeBrand === "All") return active;
    return active.filter((n) => n.brand === activeBrand);
  }, [initialNotices, activeBrand]);

  const categories = useMemo(() => {
    const scoped = initialProducts.filter(
      (p) => activeBrand === "All" || p.brand === activeBrand
    );
    const dynamicCats = Array.from(new Set(scoped.map((p) => p.category)));
    const ordered = [
      ...DEFAULT_CATEGORIES.filter((c) => dynamicCats.includes(c)),
      ...dynamicCats.filter((c) => !DEFAULT_CATEGORIES.includes(c)),
    ];
    return ["Semua", ...ordered];
  }, [initialProducts, activeBrand]);

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (!p.isActive) return false;
      if (activeBrand !== "All" && p.brand !== activeBrand) return false;
      if (selectedCategory !== "Semua" && p.category !== selectedCategory)
        return false;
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
    initialProducts,
    activeBrand,
    selectedCategory,
    promoOnly,
    newOnly,
    debouncedSearch,
    sortBy,
  ]);

  const handleBrandChange = useCallback((brand: BrandName | "All") => {
    setSelectedBrand(brand);
    setSelectedCategory("Semua");
  }, []);

  const handleReset = useCallback(() => {
    if (!lockedBrand) setSelectedBrand("All");
    setSelectedCategory("Semua");
    setSearchQuery("");
    resetAdvancedFilters();
  }, [lockedBrand, resetAdvancedFilters]);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StickyHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-40 space-y-phi-3">
        {/* Back + Brand/All Header */}
        <section className="space-y-phi-2">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line hover:border-sage/45 px-3.5 py-1.5 text-[12.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>

            <span className="rounded-full bg-canvas-elevated border border-line px-3 py-1 font-mono text-[11px] font-semibold text-sage">
              {filteredProducts.length} menu
            </span>
          </div>

          {lockedBrand && brandTheme ? (
            /* Dedicated Brand Hero Card */
            <div className="rounded-[24px] bg-canvas-elevated border border-line p-phi-3 sm:p-phi-4 space-y-phi-2">
              <div className="flex flex-wrap items-center justify-between gap-phi-2">
                <BrandLogo brand={lockedBrand} size="md" />
                <span className="inline-flex items-center gap-1 rounded-full bg-canvas-subtle border border-line px-3 py-1 font-mono text-[11.5px] font-semibold text-ink">
                  <Star className="h-3 w-3 fill-roast text-roast" />
                  {brandTheme.rating}
                </span>
              </div>

              <div>
                <h1 className="text-[28px] sm:text-[36px] font-bold tracking-[-0.035em] text-ink leading-tight">
                  {brandTheme.name}
                </h1>
                <p className="mt-1 text-[13.5px] text-ink-secondary leading-relaxed">
                  {brandTheme.tagline} · {brandTheme.signature}
                </p>
              </div>

              {/* Quick Switcher to Other Brand Pages */}
              <div className="pt-2 border-t border-line flex items-center gap-2 overflow-x-auto no-scrollbar">
                <Link
                  href="/menu"
                  className="shrink-0 rounded-full px-3 py-1 text-[11.5px] font-medium border border-line bg-canvas-subtle text-ink-secondary hover:text-ink transition-colors"
                >
                  Semua Brand
                </Link>
                {BRANDS.map((b) => {
                  const isCurrent = b.name === lockedBrand;
                  return (
                    <Link
                      key={b.name}
                      href={`/brand/${brandToSlug(b.name)}`}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-[11.5px] font-medium border transition-colors",
                        isCurrent
                          ? "bg-sage border-sage text-canvas font-semibold"
                          : "border-line bg-canvas-subtle text-ink-secondary hover:text-ink"
                      )}
                    >
                      {b.shortName}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sage">
                Katalog Lengkap
              </p>
              <h1 className="mt-1 text-[28px] sm:text-[38px] font-bold tracking-[-0.035em] text-ink leading-tight">
                Semua Menu
              </h1>
            </div>
          )}

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onOpenFilter={() => setFilterSheetOpen(true)}
            activeFilterCount={activeFilterCount}
            placeholder={
              lockedBrand
                ? `Cari menu ${lockedBrand}...`
                : "Cari kopi, matcha, atau toast..."
            }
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

        {/* Brand Tabs (Only on /menu) + Notices + Category Tabs */}
        <section className="space-y-phi-2">
          {!lockedBrand && (
            <BrandTabs selected={activeBrand} onChange={handleBrandChange} />
          )}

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
            onChange={setSelectedCategory}
          />
        </section>

        {/* Product Grid */}
        <ProductGrid
          products={filteredProducts}
          isLoading={false}
          onSelectProduct={openProductSheet}
          onResetFilters={handleReset}
        />
      </main>

      <ProductSheet notices={initialNotices} />
      <CartCheckoutModal notices={initialNotices} />
      <OutletSheet />
      <FilterSheet />
      <ProfileSheet />
    </div>
  );
}
