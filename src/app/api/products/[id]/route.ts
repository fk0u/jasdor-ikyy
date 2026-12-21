import { NextResponse } from "next/server";
import {
  readProducts,
  verifyAdminHeader,
  writeProducts,
} from "@/lib/products-store";
import { productSchema } from "@/lib/validation";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = productSchema.safeParse({ ...body, id });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data produk tidak valid.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const products = await readProducts();
    const idx = products.findIndex((p) => p.id === id);

    if (idx < 0) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updated: Product = {
      ...products[idx],
      id,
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
      sortOrder: data.sortOrder ?? products[idx].sortOrder ?? 100,
    };

    const nextList = [...products];
    nextList[idx] = updated;
    const writeResult = await writeProducts(nextList);

    return NextResponse.json({
      product: updated,
      products: nextList,
      persisted: writeResult.persisted,
      storageMode: writeResult.storageMode,
      warning: writeResult.warning,
    });
  } catch (err) {
    console.error("[PUT /api/products/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const products = await readProducts();
    const nextList = products.filter((p) => p.id !== id);

    if (nextList.length === products.length) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const writeResult = await writeProducts(nextList);

    return NextResponse.json({
      ok: true,
      products: nextList,
      persisted: writeResult.persisted,
      storageMode: writeResult.storageMode,
      warning: writeResult.warning,
    });
  } catch (err) {
    console.error("[DELETE /api/products/[id]]", err);
    return NextResponse.json(
      { error: "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}
