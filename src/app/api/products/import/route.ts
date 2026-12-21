import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSeedProducts,
  readProducts,
  slugifyProductId,
  verifyAdminHeader,
  writeProducts,
} from "@/lib/products-store";
import { productSchema } from "@/lib/validation";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    // Support resetting database back to bundled seed
    if (body?.action === "reset") {
      const seed = getSeedProducts();
      const writeResult = await writeProducts(seed);
      return NextResponse.json({
        count: seed.length,
        products: seed,
        persisted: writeResult.persisted,
        storageMode: writeResult.storageMode,
        warning: writeResult.warning,
      });
    }

    // Support bulk actions from upgraded Admin Dashboard
    if (body?.action === "bulk" && Array.isArray(body?.ids)) {
      const ids = new Set<string>(body.ids.map(String));
      const mode = String(body.mode || "");
      const current = await readProducts();
      let nextList = current;

      if (mode === "activate") {
        nextList = current.map((p) =>
          ids.has(p.id) ? { ...p, isActive: true } : p
        );
      } else if (mode === "deactivate") {
        nextList = current.map((p) =>
          ids.has(p.id) ? { ...p, isActive: false } : p
        );
      } else if (mode === "delete") {
        nextList = current.filter((p) => !ids.has(p.id));
      } else {
        return NextResponse.json(
          { error: "Aksi bulk tidak dikenali." },
          { status: 400 }
        );
      }

      const writeResult = await writeProducts(nextList);
      return NextResponse.json({
        count: ids.size,
        products: nextList,
        persisted: writeResult.persisted,
        storageMode: writeResult.storageMode,
        warning: writeResult.warning,
      });
    }

    // Standard JSON import (replace or merge)
    const rawArray = Array.isArray(body) ? body : body?.products;
    const mergeMode = Boolean(body?.merge);
    const schema = z.array(productSchema).min(1, "File JSON tidak boleh kosong");
    const parsed = schema.safeParse(rawArray);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Struktur JSON produk tidak valid.",
          issues: parsed.error.issues.slice(0, 5),
        },
        { status: 400 }
      );
    }

    const normalized: Product[] = parsed.data.map((data, index) => ({
      id: data.id || slugifyProductId(data.brand, data.name),
      brand: data.brand,
      category: data.category,
      name: data.name,
      description: data.description || undefined,
      image: data.image,
      basePrice: data.basePrice,
      promoPrice: data.promoPrice,
      largePriceDelta: data.largePriceDelta ?? 5000,
      isActive: data.isActive,
      isNew: data.isNew,
      availableSizes: data.availableSizes,
      hasTemperature: data.hasTemperature,
      hasSugarLevel: data.hasSugarLevel,
      sortOrder: data.sortOrder ?? index + 1,
    }));

    let finalList = normalized;
    if (mergeMode) {
      const existing = await readProducts();
      const map = new Map(existing.map((p) => [p.id, p]));
      for (const item of normalized) {
        map.set(item.id, item);
      }
      finalList = Array.from(map.values());
    }

    const writeResult = await writeProducts(finalList);

    return NextResponse.json({
      count: normalized.length,
      products: finalList,
      persisted: writeResult.persisted,
      storageMode: writeResult.storageMode,
      warning: writeResult.warning,
    });
  } catch (err) {
    console.error("[POST /api/products/import]", err);
    return NextResponse.json(
      { error: "Gagal mengimpor file JSON." },
      { status: 500 }
    );
  }
}
