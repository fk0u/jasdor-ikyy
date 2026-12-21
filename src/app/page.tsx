import { readProducts } from "@/lib/products-store";
import { readNotices } from "@/lib/notices-store";
import { readQueueStatus } from "@/lib/queue-store";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, notices, queue] = await Promise.all([
    readProducts(),
    readNotices(),
    readQueueStatus(),
  ]);
  const activeProducts = products.filter((p) => p.isActive);

  return (
    <HomeClient
      initialProducts={activeProducts}
      initialNotices={notices}
      initialQueue={queue}
    />
  );
}
