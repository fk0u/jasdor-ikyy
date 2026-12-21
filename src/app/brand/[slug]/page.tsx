import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readProducts } from "@/lib/products-store";
import { readNotices } from "@/lib/notices-store";
import { CatalogClient } from "@/components/menu/CatalogClient";
import { APP_NAME, slugToBrand } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = slugToBrand(slug);
  if (!brand) {
    return { title: `Brand Tidak Ditemukan — ${APP_NAME}` };
  }
  return {
    title: `${brand} — ${APP_NAME}`,
    description: `Pesan menu ${brand} lengkap berdasarkan kategori lewat ${APP_NAME}.`,
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = slugToBrand(slug);
  if (!brand) notFound();

  const [products, notices] = await Promise.all([
    readProducts(),
    readNotices(),
  ]);
  const brandProducts = products.filter((p) => p.isActive && p.brand === brand);

  return (
    <CatalogClient
      initialProducts={brandProducts}
      initialNotices={notices}
      lockedBrand={brand}
    />
  );
}
