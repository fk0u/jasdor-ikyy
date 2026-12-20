import { readProducts } from "@/lib/products-store";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await readProducts();
  const activeProducts = products.filter((p) => p.isActive);

  return <HomeClient initialProducts={activeProducts} />;
}
