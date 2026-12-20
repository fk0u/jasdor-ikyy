"use client";

import { Coffee, RotateCcw } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  onSelectProduct: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  isLoading,
  onSelectProduct,
  onResetFilters,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[24px] bg-obsidian-800/60 border border-white/[0.07] px-6 py-16 text-center flex flex-col items-center justify-center">
        <div className="h-14 w-14 rounded-[18px] bg-gold/12 border border-gold/25 flex items-center justify-center mb-4">
          <Coffee className="h-7 w-7 text-gold-light" strokeWidth={1.6} />
        </div>
        <h3 className="font-serif text-[20px] font-semibold text-ink">
          Menu tidak ditemukan
        </h3>
        <p className="mt-1.5 text-[13px] text-ink-secondary max-w-xs leading-relaxed">
          Coba ubah kata kunci pencarian atau pilih brand maupun kategori lain.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={onResetFilters}
          className="mt-5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Filter</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          onOpen={onSelectProduct}
        />
      ))}
    </div>
  );
}
