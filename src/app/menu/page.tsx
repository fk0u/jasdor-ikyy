import type { Metadata } from "next";
import { readProducts } from "@/lib/products-store";
import { readNotices } from "@/lib/notices-store";
import { CatalogClient } from "@/components/menu/CatalogClient";
import { APP_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Semua Menu — ${APP_NAME}`,
  description:
    "Jelajahi seluruh menu Fore, Kopi Kenangan, Janji Jiwa, dan Tomoro Coffee berdasarkan brand dan kategori.",
};

export default async function AllMenuPage() {
  const [products, notices] = await Promise.all([
    readProducts(),
    readNotices(),
  ]);
  const activeProducts = products.filter((p) => p.isActive);

  return (
    <CatalogClient
      initialProducts={activeProducts}
      initialNotices={notices}
    />
  );
}
