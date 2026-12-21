import { readProducts } from "@/lib/products-store";
import { readNotices } from "@/lib/notices-store";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, notices] = await Promise.all([
    readProducts(),
    readNotices(),
  ]);
  const activeProducts = products.filter((p) => p.isActive);

  return (
    <HomeClient initialProducts={activeProducts} initialNotices={notices} />
  );
}
