"use client";

import { useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Heart } from "lucide-react";
import type { BrandNotice, Product } from "@/types";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { ProductGrid } from "@/components/home/ProductGrid";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { useRouter } from "next/navigation";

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
const ProfileSheet = dynamic(
  () =>
    import("@/components/layout/ProfileSheet").then((m) => m.ProfileSheet),
  { ssr: false }
);

interface FavoritesClientProps {
  initialProducts: Product[];
  initialNotices: BrandNotice[];
}

export function FavoritesClient({
  initialProducts,
  initialNotices,
}: FavoritesClientProps) {
  const mounted = useMounted();
  const router = useRouter();
  const favoriteIds = useUIStore((s) => s.favoriteIds);
  const openProductSheet = useUIStore((s) => s.openProductSheet);

  const favoriteProducts = useMemo(() => {
    if (!mounted) return [];
    return initialProducts.filter((p) => p.isActive && favoriteIds.includes(p.id));
  }, [mounted, initialProducts, favoriteIds]);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StickyHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-40 space-y-phi-3">
        <section className="space-y-phi-2">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line hover:border-sage/45 px-3.5 py-1.5 text-[12.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line px-3 py-1 font-mono text-[11px] font-semibold text-sage">
              <Heart className="h-3 w-3 fill-current" />
              {favoriteProducts.length} tersimpan
            </span>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sage">
              Koleksi Pribadi
            </p>
            <h1 className="mt-1 text-[28px] sm:text-[38px] font-bold tracking-[-0.035em] text-ink leading-tight">
              Menu Favoritmu
            </h1>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Ketuk kartu untuk langsung kustomisasi dan masukkan ke keranjang.
            </p>
          </div>
        </section>

        <ProductGrid
          products={favoriteProducts}
          isLoading={!mounted}
          isFavoritesView
          onSelectProduct={openProductSheet}
          onResetFilters={() => router.push("/menu")}
        />
      </main>

      <ProductSheet notices={initialNotices} />
      <CartCheckoutModal notices={initialNotices} />
      <OutletSheet />
      <ProfileSheet />
    </div>
  );
}
