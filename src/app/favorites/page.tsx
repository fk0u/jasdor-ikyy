import type { Metadata } from "next";
import { readProducts } from "@/lib/products-store";
import { readNotices } from "@/lib/notices-store";
import { FavoritesClient } from "@/components/favorites/FavoritesClient";
import { APP_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Favorit — ${APP_NAME}`,
  description: `Daftar menu kopi favoritmu yang tersimpan di ${APP_NAME}.`,
};

export default async function FavoritesPage() {
  const [products, notices] = await Promise.all([
    readProducts(),
    readNotices(),
  ]);
  const activeProducts = products.filter((p) => p.isActive);

  return (
    <FavoritesClient
      initialProducts={activeProducts}
      initialNotices={notices}
    />
  );
}
