"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { RefreshCw, Sparkles, Tag, X } from "lucide-react";
import type { BrandNotice, Product } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { BottomNavDock } from "@/components/layout/BottomNavDock";
import { PWAInstallBanner } from "@/components/layout/PWAInstallBanner";
import { PromoCarousel } from "@/components/home/PromoCarousel";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { TrustStrip } from "@/components/home/TrustStrip";
import { SearchBar } from "@/components/home/SearchBar";
import { BrandTabs } from "@/components/home/BrandTabs";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { CategoryTabs } from "@/components/home/CategoryTabs";
import { ProductGrid } from "@/components/home/ProductGrid";
import { TrustAndInfoSections } from "@/components/home/TrustAndInfoSections";
import { useUIStore } from "@/store/useUIStore";

// Lazy-loaded interactive sheets & overlays (reduces initial JS bundle!)
const BrandOnboarding = dynamic(
  () =>
    import("@/components/onboarding/BrandOnboarding").then(
      (m) => m.BrandOnboarding
    ),
  { ssr: false }
);
const ProductSheet = dynamic(
  () =>
    import("@/components/product/ProductSheet").then((m) => m.ProductSheet),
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
import { useCartStore } from "@/store/useCartStore";
import { useDebounce } from "@/hooks/useDebounce";
import { useMounted } from "@/hooks/useMounted";
import { APP_NAME, DEFAULT_CATEGORIES } from "@/lib/constants";
import { calcDiscountPercent } from "@/lib/format";

interface HomeClientProps {
  initialProducts: Product[];
  initialNotices?: BrandNotice[];
}

export function HomeClient({
  initialProducts,
  initialNotices = [],
}: HomeClientProps) {
  const mounted = useMounted();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [notices, setNotices] = useState<BrandNotice[]>(initialNotices);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef<number | null>(null);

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
  const favoriteIds = useUIStore((s) => s.favoriteIds);
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const setFilterSheetOpen = useUIStore((s) => s.setFilterSheetOpen);
  const openProductSheet = useUIStore((s) => s.openProductSheet);
  const addToast = useUIStore((s) => s.addToast);
  const lastName = useCartStore((s) => s.lastName);

  const debouncedSearch = useDebounce(searchQuery, 200);

  const activeFilterCount =
    (promoOnly ? 1 : 0) + (newOnly ? 1 : 0) + (sortBy !== "popular" ? 1 : 0);

  const refreshProducts = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [prodRes, noticeRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/notices", { cache: "no-store" }),
      ]);
      if (prodRes.ok) {
        const data = (await prodRes.json()) as Product[];
        if (Array.isArray(data)) {
          setProducts(data.filter((p) => p.isActive));
        }
      }
      if (noticeRes.ok) {
        const nData = (await noticeRes.json()) as BrandNotice[];
        if (Array.isArray(nData)) setNotices(nData);
      }
      addToast({
        title: "Menu diperbarui",
        description: "Daftar harga, promo & info brand terbaru siap dipesan.",
        variant: "info",
      });
    } catch {
      // Keep current list on offline failure
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [addToast]);

  useEffect(() => {
    // Avoid blocking hydration with a duplicate fetch since SSR already passed fresh products.
    // Revalidate quietly when browser is idle (or when user pulls to refresh).
    if (typeof window === "undefined") return;
    let active = true;
    const revalidate = () => {
      fetch("/api/products")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && Array.isArray(data)) {
            setProducts(data.filter((p: Product) => p.isActive));
          }
        })
        .catch(() => {});

      fetch("/api/notices")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && Array.isArray(data)) {
            setNotices(data as BrandNotice[]);
          }
        })
        .catch(() => {});
    };

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof idleWin.requestIdleCallback === "function") {
      const id = idleWin.requestIdleCallback(revalidate, { timeout: 3500 });
      return () => {
        active = false;
        idleWin.cancelIdleCallback?.(id);
      };
    }

    const timer = window.setTimeout(revalidate, 2000);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 0) {
      touchStartY.current = e.touches[0].clientY;
    } else {
      touchStartY.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY.current === null || isRefreshing) return;
    const diff = e.touches[0].clientY - touchStartY.current;
    if (diff > 0 && window.scrollY <= 0) {
      setPullDistance(Math.min(72, diff * 0.45));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= 54 && !isRefreshing) {
      refreshProducts();
    } else {
      setPullDistance(0);
    }
    touchStartY.current = null;
  };

  const activeBrand = mounted ? selectedBrand : "All";

  const visibleNotices = useMemo(() => {
    const active = notices.filter(
      (n) => n.isActive && (n.title.trim() || n.message.trim())
    );
    if (activeBrand === "All") return active;
    return active.filter((n) => n.brand === activeBrand);
  }, [notices, activeBrand]);

  const categories = useMemo(() => {
    const brandScoped = products.filter(
      (p) => activeBrand === "All" || p.brand === activeBrand
    );
    const dynamicCats = Array.from(new Set(brandScoped.map((p) => p.category)));
    const ordered = [
      ...DEFAULT_CATEGORIES.filter((c) => dynamicCats.includes(c)),
      ...dynamicCats.filter((c) => !DEFAULT_CATEGORIES.includes(c)),
    ];
    return ["Semua", ...ordered];
  }, [products, activeBrand]);

  const featuredProducts = useMemo(() => {
    const picks = products.filter((p) => p.isActive && (p.isNew || p.promoPrice));
    return picks.slice(0, 6);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (activeTab === "favorites" && !favoriteIds.includes(p.id))
        return false;
      if (activeTab === "home") {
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

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => getEff(a) - getEff(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => getEff(b) - getEff(a));
    }
    if (sortBy === "discount") {
      return [...list].sort((a, b) => getDisc(b) - getDisc(a));
    }
    return list;
  }, [
    products,
    activeTab,
    favoriteIds,
    activeBrand,
    selectedCategory,
    promoOnly,
    newOnly,
    debouncedSearch,
    sortBy,
  ]);

  const handleResetFilters = useCallback(() => {
    if (activeTab === "favorites") {
      setActiveTab("home");
    }
    setBrandFilter("All");
    setCategory("Semua");
    setSearchQuery("");
    resetAdvancedFilters();
  }, [
    activeTab,
    setActiveTab,
    setBrandFilter,
    setCategory,
    setSearchQuery,
    resetAdvancedFilters,
  ]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="min-h-[100dvh] flex flex-col"
    >
      <BrandOnboarding />
      <StickyHeader />

      {/* Pull to refresh indicator */}
      {(pullDistance > 8 || isRefreshing) && (
        <div
          style={{ height: isRefreshing ? 44 : pullDistance }}
          className="flex items-center justify-center overflow-hidden transition-all"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-canvas-elevated border border-line-strong px-3 py-1 text-[11px] text-ink-secondary shadow-sm">
            <RefreshCw
              className={`h-3.5 w-3.5 text-sage ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>
              {isRefreshing
                ? "Memperbarui menu..."
                : pullDistance >= 54
                  ? "Lepas untuk refresh"
                  : "Tarik untuk refresh"}
            </span>
          </div>
        </div>
      )}

      <motion.main
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 mx-auto w-full max-w-6xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-40 space-y-phi-4"
      >
        <PWAInstallBanner />

        {/* Editorial Greeting + Search */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sage">
                {mounted && lastName
                  ? `Halo, ${lastName}`
                  : `${APP_NAME} · Specialty Jastip`}
              </p>
              <h1 className="mt-1 text-[32px] sm:text-[44px] font-bold leading-[1.04] tracking-[-0.04em] text-ink">
                {activeTab === "favorites"
                  ? "Menu Favoritmu."
                  : "Diseduh saat kamu pesan."}
              </h1>
            </div>
            <p className="text-[13px] text-ink-secondary max-w-xs leading-relaxed">
              Pilih dari Fore, Kopi Kenangan, Janji Jiwa, &amp; Tomoro Coffee —
              struk asli outlet, jasa flat Rp1.000.
            </p>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onOpenFilter={() => setFilterSheetOpen(true)}
            activeFilterCount={activeFilterCount}
          />

          {/* Active Advanced Filter Pills */}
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

        {activeTab === "home" && !debouncedSearch && (
          <>
            <TrustStrip />

            <PromoCarousel
              onSelectBrand={(brand) => {
                setBrandFilter(brand);
                document
                  .getElementById("menu-section")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />

            <FeaturedCarousel
              products={featuredProducts}
              onSelectProduct={openProductSheet}
            />
          </>
        )}

        {/* Controls + Catalog */}
        <section id="menu-section" className="space-y-4 scroll-mt-20">
          {activeTab === "home" && (
            <>
              <BrandTabs selected={activeBrand} onChange={setBrandFilter} />
              {visibleNotices.length > 0 && (
                <div className="space-y-2.5">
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
              />
            </>
          )}

          <div className="flex items-end justify-between pt-1">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage">
                Katalog Menu
              </p>
              <h2 className="mt-0.5 text-[22px] sm:text-[26px] font-bold tracking-[-0.03em] text-ink leading-tight">
                {activeTab === "favorites"
                  ? "Tersimpan"
                  : activeBrand === "All"
                    ? "Semua Menu"
                    : activeBrand}
              </h2>
              <p className="text-[12px] text-ink-secondary">
                Ketuk kartu untuk kustomisasi ukuran, es, &amp; gula
              </p>
            </div>
            <span className="rounded-full bg-canvas-elevated border border-line px-3 py-1 font-mono text-[11px] font-semibold text-sage">
              {filteredProducts.length} menu
            </span>
          </div>

          <ProductGrid
            products={filteredProducts}
            isLoading={!mounted}
            isFavoritesView={activeTab === "favorites"}
            onSelectProduct={openProductSheet}
            onResetFilters={handleResetFilters}
          />
        </section>

        <TrustAndInfoSections />
      </motion.main>

      <BottomNavDock />
      <ProductSheet notices={notices} />
      <OutletSheet />
      <FilterSheet />
      <ProfileSheet />
    </div>
  );
}
