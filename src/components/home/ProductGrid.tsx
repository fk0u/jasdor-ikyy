"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Coffee, Heart, Loader2, RotateCcw } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton, ProductGridSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

const INITIAL_BATCH = 8;
const LOAD_STEP = 4;

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  isFavoritesView?: boolean;
  onSelectProduct: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  isLoading,
  isFavoritesView = false,
  onSelectProduct,
  onResetFilters,
}: ProductGridProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Reset batch count whenever the filtered dataset changes
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
    setIsLoadingMore(false);
  }, [products]);

  const hasMore = visibleCount < products.length;

  const loadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(products.length, prev + LOAD_STEP));
      setIsLoadingMore(false);
    }, 280);
  };

  // Automatic lazy-loading via IntersectionObserver sentinel
  useEffect(() => {
    if (!hasMore || isLoading) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: "160px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, isLoading, visibleCount, isLoadingMore, products.length]);

  if (isLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[28px] bg-white border border-ink/[0.06] px-6 py-16 text-center flex flex-col items-center justify-center shadow-soft">
        <div className="h-14 w-14 rounded-full bg-cream-200 flex items-center justify-center mb-4">
          {isFavoritesView ? (
            <Heart className="h-7 w-7 text-roast" strokeWidth={1.8} />
          ) : (
            <Coffee className="h-7 w-7 text-espresso" strokeWidth={1.8} />
          )}
        </div>
        <h3 className="font-serif text-[22px] font-bold text-ink">
          {isFavoritesView
            ? "Belum ada menu favorit"
            : "Menu tidak ditemukan"}
        </h3>
        <p className="mt-1.5 text-[13.5px] text-ink-secondary max-w-xs leading-relaxed">
          {isFavoritesView
            ? "Ketuk ikon hati pada kopi pilihanmu untuk menyimpannya di sini."
            : "Coba ubah kata kunci pencarian atau reset filter untuk melihat semua menu."}
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={onResetFilters}
          className="mt-5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isFavoritesView ? "Jelajahi Menu" : "Reset Filter"}</span>
        </Button>
      </div>
    );
  }

  const visibleProducts = products.slice(0, visibleCount);
  const remaining = Math.max(0, products.length - visibleCount);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {visibleProducts.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index % INITIAL_BATCH}
            onOpen={onSelectProduct}
          />
        ))}

        {isLoadingMore &&
          Array.from({ length: Math.min(remaining, 4) }).map((_, idx) => (
            <ProductCardSkeleton key={`sk-${idx}`} />
          ))}
      </div>

      {/* Sentinel + Manual Fallback Button */}
      {hasMore && (
        <div ref={sentinelRef} className="flex flex-col items-center gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={loadMore}
            disabled={isLoadingMore}
            className="min-w-[210px]"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-espresso" />
                <span>Memuat menu...</span>
              </>
            ) : (
              <>
                <span>Muat {remaining} Menu Lainnya</span>
                <ChevronDown className="h-4 w-4" />
              </>
            )}
          </Button>
          <p className="text-[11px] text-ink-tertiary">
            Menampilkan {visibleProducts.length} dari {products.length} menu
          </p>
        </div>
      )}
    </div>
  );
}
