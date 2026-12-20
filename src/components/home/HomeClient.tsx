"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RefreshCw, ShieldCheck } from "lucide-react";
import type { Product } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { FloatingCartBar } from "@/components/layout/FloatingCartBar";
import { PWAInstallBanner } from "@/components/layout/PWAInstallBanner";
import { BrandOnboarding } from "@/components/onboarding/BrandOnboarding";
import { PromoCarousel } from "@/components/home/PromoCarousel";
import { SearchBar } from "@/components/home/SearchBar";
import { BrandTabs } from "@/components/home/BrandTabs";
import { CategoryTabs } from "@/components/home/CategoryTabs";
import { ProductGrid } from "@/components/home/ProductGrid";
import { ProductSheet } from "@/components/product/ProductSheet";
import { useUIStore } from "@/store/useUIStore";
import { useDebounce } from "@/hooks/useDebounce";
import { useMounted } from "@/hooks/useMounted";
import { APP_NAME, DEFAULT_CATEGORIES } from "@/lib/constants";

interface HomeClientProps {
  initialProducts: Product[];
}

export function HomeClient({ initialProducts }: HomeClientProps) {
  const mounted = useMounted();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef<number | null>(null);

  const selectedBrand = useUIStore((s) => s.selectedBrandFilter);
  const setBrandFilter = useUIStore((s) => s.setBrandFilter);
  const selectedCategory = useUIStore((s) => s.selectedCategory);
  const setCategory = useUIStore((s) => s.setCategory);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const openProductSheet = useUIStore((s) => s.openProductSheet);
  const addToast = useUIStore((s) => s.addToast);

  const debouncedSearch = useDebounce(searchQuery, 220);

  const refreshProducts = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as Product[];
        if (Array.isArray(data)) {
          setProducts(data.filter((p) => p.isActive));
          addToast({
            title: "Menu diperbarui",
            description: "Daftar harga dan promo terbaru siap dipesan.",
            variant: "info",
          });
        }
      }
    } catch {
      // Keep current list on offline failure
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [addToast]);

  // Sync fresh products on mount in case admin changed data/products.json
  useEffect(() => {
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setProducts(data.filter((p: Product) => p.isActive));
        }
      })
      .catch(() => {
        // ignore offline errors
      });
    return () => {
      active = false;
    };
  }, []);

  // Optional pull-to-refresh gesture on mobile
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

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.isActive) return false;
      if (activeBrand !== "All" && p.brand !== activeBrand) return false;
      if (selectedCategory !== "Semua" && p.category !== selectedCategory)
        return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.description ?? ""}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [products, activeBrand, selectedCategory, debouncedSearch]);

  const handleResetFilters = () => {
    setBrandFilter("All");
    setCategory("Semua");
    setSearchQuery("");
  };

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
          <div className="inline-flex items-center gap-2 rounded-full bg-obsidian-800 border border-white/10 px-3 py-1 text-[11px] text-ink-secondary">
            <RefreshCw
              className={`h-3.5 w-3.5 text-gold ${isRefreshing ? "animate-spin" : ""}`}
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
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-4 pb-32 space-y-5"
      >
        <PWAInstallBanner />

        <PromoCarousel
          onSelectBrand={(brand) => {
            setBrandFilter(brand);
            const el = document.getElementById("menu-section");
            el?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />

        {/* Controls Section */}
        <section id="menu-section" className="space-y-3.5 scroll-mt-20">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <BrandTabs selected={activeBrand} onChange={setBrandFilter} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <CategoryTabs
              categories={categories}
              selected={selectedCategory}
              onChange={setCategory}
            />
            <p className="text-[12px] text-ink-tertiary shrink-0 hidden sm:block">
              Menampilkan{" "}
              <span className="text-ink font-medium">
                {filteredProducts.length}
              </span>{" "}
              menu
            </p>
          </div>
        </section>

        {/* Menu Header (Mobile count) */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <h1 className="font-serif text-[22px] sm:text-[26px] font-semibold text-ink leading-tight">
              {activeBrand === "All" ? "Pilihan Kopi Favorit" : activeBrand}
            </h1>
            <p className="text-[12px] text-ink-secondary mt-0.5">
              Ketuk menu untuk kustomisasi ukuran, es, dan level gula
            </p>
          </div>
          <span className="sm:hidden rounded-full bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 text-[11px] text-ink-secondary font-medium">
            {filteredProducts.length} menu
          </span>
        </div>

        <ProductGrid
          products={filteredProducts}
          isLoading={!mounted}
          onSelectProduct={openProductSheet}
          onResetFilters={handleResetFilters}
        />

        {/* Subtle Footer */}
        <footer className="pt-8 pb-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-ink-tertiary">
          <p>
            © {new Date().getFullYear()} {APP_NAME}. Layanan jasa order cepat &
            terpercaya.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-ink-tertiary hover:text-gold-light transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Dashboard</span>
          </Link>
        </footer>
      </motion.main>

      <FloatingCartBar />
      <ProductSheet />
    </div>
  );
}
