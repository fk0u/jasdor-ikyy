import { NextResponse } from "next/server";
import { verifyAdminHeader } from "@/lib/products-store";
import { readOutletsData, writeOutletsData } from "@/lib/outlets-store";
import { runFullScrape } from "@/lib/scraper";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  const data = await readOutletsData();
  return NextResponse.json({
    updatedAt: data.updatedAt,
    sources: data.sources,
    totalOutlets: data.outlets.length,
    totalMenus: data.menus.length,
    sampleOutlets: data.outlets
      .filter((o) => /samarinda/i.test(`${o.city} ${o.name} ${o.address}`))
      .slice(0, 12),
    sampleMenus: data.menus.slice(0, 16),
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
    const result = await runFullScrape();
    const payload = {
      updatedAt: new Date().toISOString(),
      sources: result.sources,
      outlets: result.outlets,
      menus: result.menus,
    };
    const writeResult = await writeOutletsData(payload);

    return NextResponse.json({
      updatedAt: payload.updatedAt,
      sources: payload.sources,
      totalOutlets: payload.outlets.length,
      totalMenus: payload.menus.length,
      sampleOutlets: payload.outlets
        .filter((o) => /samarinda/i.test(`${o.city} ${o.name} ${o.address}`))
        .slice(0, 12),
      sampleMenus: payload.menus.slice(0, 16),
      persisted: writeResult.persisted,
      storageMode: writeResult.storageMode,
      warning: writeResult.warning,
    });
  } catch (err) {
    console.error("[POST /api/scrape]", err);
    return NextResponse.json(
      { error: "Gagal menjalankan scrape data outlet & menu." },
      { status: 500 }
    );
  }
}
