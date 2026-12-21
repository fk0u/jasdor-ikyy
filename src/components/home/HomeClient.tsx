"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowUpRight, RefreshCw, Sparkles, Star, Tag, X } from "lucide-react";
import type { BrandName, BrandNotice, Product } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { BottomNavDock } from "@/components/layout/BottomNavDock";
import { PWAInstallBanner } from "@/components/layout/PWAInstallBanner";
import { PromoCarousel } from "@/components/home/PromoCarousel";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { SearchBar } from "@/components/home/SearchBar";
import { ProductCard } from "@/components/home/ProductCard";
import { ProductGrid } from "@/components/home/ProductGrid";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { useDebounce } from "@/hooks/useDebounce";
import { useMounted } from "@/hooks/useMounted";
import { APP_NAME, BRANDS, brandToSlug } from "@/lib/constants";
import { calcDiscountPercent } from "@/lib/format";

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

interface HomeClientProps {
  initialProducts: Product[];
  initialNotices?: BrandNotice[];
}

export function HomeClient({
  initialProducts,
  initialNotices = [],
}: HomeClientProps) {
  const mounted = useMounted();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [notices, setNotices] = useState<BrandNotice[]>(initialNotices);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef<number | null>(null);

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
  const hasActiveSearchOrFilter =
    Boolean(debouncedSearch.trim()) || promoOnly || newOnly || sortBy !== "popular";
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
        description: "Daftar harga & promo terbaru siap dipesan.",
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
    touchStartY.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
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

  const brandCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.brand] = (map[p.brand] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const featuredProducts = useMemo(() => {
    const picks = products.filter((p) => p.isActive && (p.isNew || p.promoPrice));
    return picks.slice(0, 6);
  }, [products]);

  // Curated 1-per-brand signature preview for Home (4 items total — super fast & clean)
  const curatedPreview = useMemo(() => {
    const result: Product[] = [];
    for (const brand of BRANDS) {
      const match = products.find(
        (p) => p.brand === brand.name && (p.promoPrice || p.isNew)
      ) ?? products.find((p) => p.brand === brand.name);
      if (match) result.push(match);
    }
    return result;
  }, [products]);

  // Used only when searching or viewing Favorites on Home
  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (activeTab === "favorites" && !favoriteIds.includes(p.id)) return false;
      if (promoOnly && !(p.promoPrice && p.promoPrice < p.basePrice)) return false;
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

    if (sortBy === "price-asc") return [...list].sort((a, b) => getEff(a) - getEff(b));
    if (sortBy === "price-desc") return [...list].sort((a, b) => getEff(b) - getEff(a));
    if (sortBy === "discount") return [...list].sort((a, b) => getDisc(b) - getDisc(a));
    return list;
  }, [products, activeTab, favoriteIds, promoOnly, newOnly, debouncedSearch, sortBy]);

  const handleResetFilters = useCallback(() => {
    if (activeTab === "favorites") setActiveTab("home");
    setSearchQuery("");
    resetAdvancedFilters();
  }, [activeTab, setActiveTab, setSearchQuery, resetAdvancedFilters]);

  const handlePromoBrandSelect = useCallback(
    (brand: BrandName | "All") => {
      if (brand === "All") {
        router.push("/menu");
      } else {
        router.push(`/brand/${brandToSlug(brand)}`);
      }
    },
    [router]
  );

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
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 mx-auto w-full max-w-6xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-40 space-y-phi-4"
      >
        <PWAInstallBanner />

        {/* Editorial Greeting + Search */}
        <section className="space-y-phi-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-phi-1">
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
              Pilih kedai favoritmu atau jelajahi katalog lengkap dalam satu
              tempat.
            </p>
          </div>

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

        {/* Search / Favorites Mode */}
        {activeTab === "favorites" || hasActiveSearchOrFilter ? (
          <section className="space-y-phi-3">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage">
                  {activeTab === "favorites" ? "Koleksi Tersimpan" : "Hasil Pencarian"}
                </p>
                <h2 className="mt-0.5 text-[22px] sm:text-[26px] font-bold tracking-[-0.03em] text-ink">
                  {activeTab === "favorites"
                    ? "Favoritmu"
                    : `“${debouncedSearch.trim() || "Filter Aktif"}”`}
                </h2>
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
        ) : (
          /* Curated Home Mode (No 286-item dump!) */
          <>
            <PromoCarousel onSelectBrand={handlePromoBrandSelect} />

            {/* Section 1: Dedicated Brand Directory -> /brand/[slug] */}
            <section className="space-y-phi-2">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage">
                    Official Partners
                  </p>
                  <h2 className="mt-0.5 text-[22px] sm:text-[25px] font-bold tracking-[-0.03em] text-ink leading-tight">
                    Jelajahi per Brand
                  </h2>
                </div>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-sage hover:underline shrink-0"
                >
                  <span>Semua Menu</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-phi-2">
                {BRANDS.map((brand) => (
                  <Link
                    key={brand.name}
                    href={`/brand/${brandToSlug(brand.name)}`}
                    className="group card-lift rounded-[21px] bg-canvas-elevated border border-line hover:border-sage/45 p-phi-3 flex flex-col justify-between gap-phi-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <BrandLogo brand={brand.name} size="sm" />
                      <span className="h-8 w-8 rounded-full bg-canvas-subtle border border-line text-ink-secondary flex items-center justify-center shrink-0 group-hover:bg-sage group-hover:text-canvas group-hover:border-sage transition-colors">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div>
                      <p className="text-[15.5px] font-bold tracking-[-0.02em] text-ink leading-tight">
                        {brand.name}
                      </p>
                      <p className="mt-1 text-[11.5px] text-ink-secondary line-clamp-2 leading-snug">
                        {brand.tagline}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-line flex items-center justify-between font-mono text-[10.5px] text-ink-tertiary">
                      <span>{brandCounts[brand.name] ?? 0} menu</span>
                      <span className="inline-flex items-center gap-1 text-ink font-semibold">
                        <Star className="h-2.5 w-2.5 fill-roast text-roast" />
                        {brand.rating}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Section 2: Featured Picks Carousel */}
            <FeaturedCarousel
              products={featuredProducts}
              onSelectProduct={openProductSheet}
            />

            {/* Section 3: Compact Curated Preview + CTA to /menu */}
            <section className="space-y-phi-3">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage">
                    Signature Highlights
                  </p>
                  <h2 className="mt-0.5 text-[22px] sm:text-[25px] font-bold tracking-[-0.03em] text-ink leading-tight">
                    Pilihan Populer
                  </h2>
                </div>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line hover:border-sage/45 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors shrink-0"
                >
                  <span>Lihat Semua</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-sage" />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-phi-2">
                {curatedPreview.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onOpen={openProductSheet}
                  />
                ))}
              </div>

              <div className="pt-1 flex justify-center">
                <Link
                  href="/menu"
                  className="inline-flex items-center justify-center gap-2 h-12 px-phi-4 rounded-full bg-sage text-canvas text-[13.5px] font-semibold shadow-pill hover:bg-sage-hover active:scale-[0.97] transition-all"
                >
                  <span>Jelajahi Semua {products.length} Menu</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                </Link>
              </div>
            </section>

            {/* Compact Footer Link to Dedicated /info Page */}
            <footer className="pt-phi-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-secondary">
              <span className="font-mono text-[11px] text-ink-tertiary">
                © {new Date().getFullYear()} {APP_NAME} · Samarinda
              </span>
              <Link
                href="/info"
                className="inline-flex items-center gap-1 font-semibold text-ink hover:text-sage transition-colors"
              >
                <span>Cara Kerja &amp; FAQ</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </footer>
          </>
        )}
      </motion.main>

      <BottomNavDock />
      <ProductSheet notices={notices} />
      <OutletSheet />
      <FilterSheet />
      <ProfileSheet />
    </div>
  );
}
