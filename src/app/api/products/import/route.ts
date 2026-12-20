import { NextResponse } from "next/server";
import { z } from "zod";
import {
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
    const rawArray = Array.isArray(body) ? body : body?.products;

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

    const writeResult = await writeProducts(normalized);

    return NextResponse.json({
      count: normalized.length,
      products: normalized,
      persisted: writeResult.persisted,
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
