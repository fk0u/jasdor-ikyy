import { NextResponse } from "next/server";
import {
  getConfiguredStorageMode,
  readProducts,
  slugifyProductId,
  verifyAdminHeader,
  writeProducts,
} from "@/lib/products-store";
import { productSchema } from "@/lib/validation";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await readProducts();
  return NextResponse.json(products, {
    headers: {
      "X-Storage-Mode": getConfiguredStorageMode(),
    },
  });
}

export async function POST(request: Request) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);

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
    const data = parsed.data;
    const id = data.id || slugifyProductId(data.brand, data.name);

    const existing = products.some((p) => p.id === id);
    const finalId = existing
      ? `${id}-${Date.now().toString(36).slice(-3)}`
      : id;

    const newProduct: Product = {
      id: finalId,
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
      sortOrder: data.sortOrder ?? products.length + 1,
    };

    const nextList = [...products, newProduct];
    const writeResult = await writeProducts(nextList);

    return NextResponse.json(
      {
        product: newProduct,
        products: nextList,
        persisted: writeResult.persisted,
        storageMode: writeResult.storageMode,
        warning: writeResult.warning,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/products]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan produk baru." },
      { status: 500 }
    );
  }
}
