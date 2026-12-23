import { NextResponse } from "next/server";
import { readOutletsData } from "@/lib/outlets-store";
import { calcDistanceKm } from "@/lib/scraper";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const brand = searchParams.get("brand")?.trim();
  const q = searchParams.get("q")?.trim().toLowerCase();
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const limitParam = Number(searchParams.get("limit") ?? 40);
  const limit = Number.isFinite(limitParam)
    ? Math.max(1, Math.min(200, limitParam))
    : 40;

  const data = await readOutletsData();
  let outlets = data.outlets;

  if (brand && brand !== "All") {
    outlets = outlets.filter((o) => o.brand === brand);
  }

  if (q) {
    outlets = outlets.filter((o) =>
      `${o.name} ${o.address} ${o.city} ${o.brand}`.toLowerCase().includes(q)
    );
  }

  const lat = latParam !== null ? Number(latParam) : NaN;
  const lng = lngParam !== null ? Number(lngParam) : NaN;

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    const withDist = outlets
      .map((o) => ({
        ...o,
        distanceKm:
          o.lat !== null && o.lng !== null
            ? calcDistanceKm(lat, lng, o.lat, o.lng)
            : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      })
      .slice(0, limit);

    return NextResponse.json({
      updatedAt: data.updatedAt,
      sources: data.sources,
      totalOutlets: data.outlets.length,
      outlets: withDist,
    });
  }

  // Default: prioritize Samarinda outlets first, then alphabetical
  const sorted = [...outlets]
    .sort((a, b) => {
      const aSmr = /samarinda/i.test(`${a.city} ${a.name} ${a.address}`) ? 0 : 1;
      const bSmr = /samarinda/i.test(`${b.city} ${b.name} ${b.address}`) ? 0 : 1;
      if (aSmr !== bSmr) return aSmr - bSmr;
      return a.name.localeCompare(b.name);
    })
    .slice(0, limit);

  return NextResponse.json({
    updatedAt: data.updatedAt,
    sources: data.sources,
    totalOutlets: data.outlets.length,
    outlets: sorted,
  });
}
