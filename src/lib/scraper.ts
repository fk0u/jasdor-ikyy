import type {
  OutletItem,
  ScrapeBrandStatus,
  ScrapedMenuItem,
} from "@/types";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const SCRAPE_SOURCES = {
  "Kopi Kenangan": {
    outletUrl: "https://kenanganglobal.com/id/outlets",
    menuUrl: "https://kenanganglobal.com/id/menu",
  },
  Fore: {
    outletUrl: "https://fore.coffee/id/lokasi-store/",
    menuUrl: "https://fore.coffee/id/menu-indo/",
  },
} as const;

/** Curated Samarinda fallback outlets for brands without public scrape endpoints */
export const CURATED_SAMARINDA_OUTLETS: OutletItem[] = [
  {
    id: "curated-jj-bigmall",
    brand: "Janji Jiwa",
    name: "Janji Jiwa Big Mall Samarinda",
    address: "Big Mall Samarinda, Jl. Untung Suropati No. 8, Samarinda",
    city: "Samarinda",
    lat: -0.5256,
    lng: 117.1166,
    source: "curated",
  },
  {
    id: "curated-jj-scp",
    brand: "Janji Jiwa",
    name: "Janji Jiwa Samarinda Central Plaza",
    address: "SCP, Jl. Pulau Irian No. 1, Samarinda",
    city: "Samarinda",
    lat: -0.5019,
    lng: 117.1526,
    source: "curated",
  },
  {
    id: "curated-tomoro-bigmall",
    brand: "Tomoro Coffee",
    name: "Tomoro Coffee Big Mall Samarinda",
    address: "Big Mall Samarinda, Jl. Untung Suropati No. 8, Samarinda",
    city: "Samarinda",
    lat: -0.5256,
    lng: 117.1166,
    source: "curated",
  },
  {
    id: "curated-tomoro-lem",
    brand: "Tomoro Coffee",
    name: "Tomoro Coffee Lembuswana Samarinda",
    address: "Mall Lembuswana, Jl. Letjen S. Parman, Samarinda",
    city: "Samarinda",
    lat: -0.4743,
    lng: 117.1476,
    source: "curated",
  },
];

/** Haversine distance in kilometers */
export function calcDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round(km * 1000))} m`;
  return `${km.toFixed(1)} km`;
}

/** Decode Nuxt 3 devalue-style flat array payload recursively */
function decodeNuxtValue(arr: unknown[], value: unknown, depth = 0): unknown {
  if (depth > 10 || value === null || value === undefined) return value;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value < arr.length) {
    return decodeNuxtValue(arr, arr[value], depth + 1);
  }
  if (Array.isArray(value)) {
    // Nuxt special wrappers like ["ShallowReactive", idx] or ["Reactive", idx]
    if (
      value.length === 2 &&
      typeof value[0] === "string" &&
      (value[0] === "ShallowReactive" ||
        value[0] === "Reactive" ||
        value[0] === "Ref") &&
      typeof value[1] === "number"
    ) {
      return decodeNuxtValue(arr, arr[value[1]], depth + 1);
    }
    return value.map((v) => decodeNuxtValue(arr, v, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = decodeNuxtValue(arr, v, depth + 1);
    }
    return out;
  }
  return value;
}

/** Scrape Kopi Kenangan Outlets from official JSON-LD on kenanganglobal.com/id/outlets */
export async function scrapeKopiKenanganOutlets(): Promise<OutletItem[]> {
  const res = await fetch(SCRAPE_SOURCES["Kopi Kenangan"].outletUrl, {
    headers: { "User-Agent": USER_AGENT },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KK Outlets HTTP ${res.status}`);
  const html = await res.text();

  const ldMatches = [
    ...html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    ),
  ];

  const outlets: OutletItem[] = [];
  const seen = new Set<string>();

  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const nodes: Record<string, unknown>[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.["@graph"])
          ? parsed["@graph"]
          : Array.isArray(parsed?.itemListElement)
            ? parsed.itemListElement.map(
                (el: Record<string, unknown>) =>
                  (el?.item as Record<string, unknown>) ?? el
              )
            : [parsed];

      for (const node of nodes) {
        if (!node || node["@type"] !== "CafeOrCoffeeShop") continue;
        const name = String(node.name ?? "").trim();
        if (!name) continue;
        const addr = (node.address ?? {}) as Record<string, unknown>;
        const geo = (node.geo ?? {}) as Record<string, unknown>;
        const street = String(addr.streetAddress ?? "").trim();
        const city = String(addr.addressLocality ?? "").trim() || "Indonesia";
        const lat = Number(geo.latitude);
        const lng = Number(geo.longitude);
        const rawId = String(node["@id"] ?? name).replace(/[^a-zA-Z0-9_-]/g, "");
        const id = `kk-${rawId.slice(-28) || outlets.length}`;
        if (seen.has(id)) continue;
        seen.add(id);

        outlets.push({
          id,
          brand: "Kopi Kenangan",
          name,
          address: street || `${name}, ${city}`,
          city,
          lat: Number.isFinite(lat) && lat !== 0 ? lat : null,
          lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
          source: "scraped",
        });
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  return outlets;
}

/** Scrape Kopi Kenangan Menu from official __NUXT_DATA__ on kenanganglobal.com/id/menu */
export async function scrapeKopiKenanganMenu(): Promise<ScrapedMenuItem[]> {
  const res = await fetch(SCRAPE_SOURCES["Kopi Kenangan"].menuUrl, {
    headers: { "User-Agent": USER_AGENT },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KK Menu HTTP ${res.status}`);
  const html = await res.text();

  const match = html.match(/id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return [];

  const arr = JSON.parse(match[1]) as unknown[];
  const root = decodeNuxtValue(arr, arr[0]) as Record<string, unknown>;
  const dataObj = (root?.data ?? {}) as Record<string, unknown>;
  const menuBlock = (dataObj["menu-id"] ??
    Object.values(dataObj).find(
      (v) => v && typeof v === "object" && "products" in (v as object)
    )) as Record<string, unknown> | undefined;

  if (!menuBlock) return [];

  const catMap = new Map<string, string>();
  const rawCats = Array.isArray(menuBlock.categories)
    ? (menuBlock.categories as Record<string, unknown>[])
    : [];
  for (const c of rawCats) {
    if (c?.id && c?.name) catMap.set(String(c.id), String(c.name));
  }

  const rawProducts = Array.isArray(menuBlock.products)
    ? (menuBlock.products as Record<string, unknown>[])
    : [];

  const items: ScrapedMenuItem[] = [];
  for (const p of rawProducts) {
    const name = String(p?.name ?? p?.title ?? "").trim();
    if (!name) continue;
    const catId = String(p?.categoryId ?? p?.category ?? "");
    const category =
      catMap.get(catId) ||
      (typeof p?.categoryName === "string" ? p.categoryName : "Coffee");
    items.push({
      id: `kk-menu-${String(p?.id ?? items.length)}`,
      brand: "Kopi Kenangan",
      name,
      category,
      description:
        typeof p?.description === "string" ? p.description.trim() : undefined,
      image:
        typeof p?.image === "string"
          ? p.image
          : typeof p?.imageUrl === "string"
            ? p.imageUrl
            : undefined,
    });
  }

  return items;
}

/** Scrape Fore Coffee Outlets from fore.coffee/id/lokasi-store/ + official public API */
export async function scrapeForeOutlets(): Promise<OutletItem[]> {
  const pageRes = await fetch(SCRAPE_SOURCES.Fore.outletUrl, {
    headers: { "User-Agent": USER_AGENT },
    cache: "no-store",
  });
  if (!pageRes.ok) throw new Error(`Fore Outlets Page HTTP ${pageRes.status}`);
  const html = await pageRes.text();

  const tokenMatch = html.match(/["']wp-token["']\s*:\s*["']([^"']+)["']/);
  const token = tokenMatch?.[1];
  if (!token) throw new Error("Fore store token tidak ditemukan di halaman");

  const apiRes = await fetch("https://api.fore.coffee/store/all_with_token", {
    headers: {
      "Content-Type": "application/json",
      "wp-token": token,
      "User-Agent": USER_AGENT,
    },
    cache: "no-store",
  });
  if (!apiRes.ok) throw new Error(`Fore Outlets API HTTP ${apiRes.status}`);
  const json = (await apiRes.json()) as {
    payload?: Array<{
      st_id?: string | number;
      st_name?: string;
      st_address?: string;
      st_city?: string;
      st_lat?: string | number;
      st_long?: string | number;
    }>;
  };

  const payload = Array.isArray(json?.payload) ? json.payload : [];
  return payload
    .filter((s) => s?.st_name)
    .map((s, idx) => {
      const name = String(s.st_name).trim();
      const address = String(s.st_address ?? "").trim();
      const lat = Number(s.st_lat);
      const lng = Number(s.st_long);
      const inferredCity =
        s.st_city?.trim() ||
        (/samarinda/i.test(`${name} ${address}`)
          ? "Samarinda"
          : /balikpapan/i.test(`${name} ${address}`)
            ? "Balikpapan"
            : "Indonesia");

      return {
        id: `fore-${String(s.st_id ?? idx)}`,
        brand: "Fore" as const,
        name: name.toLowerCase().startsWith("fore")
          ? name
          : `Fore Coffee ${name}`,
        address: address || name,
        city: inferredCity,
        lat: Number.isFinite(lat) && lat !== 0 ? lat : null,
        lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
        source: "scraped" as const,
      };
    });
}

/** Scrape Fore Coffee Menu from fore.coffee/id/menu-indo/ + official public API */
export async function scrapeForeMenu(): Promise<ScrapedMenuItem[]> {
  const pageRes = await fetch(SCRAPE_SOURCES.Fore.menuUrl, {
    headers: { "User-Agent": USER_AGENT },
    cache: "no-store",
  });
  if (!pageRes.ok) throw new Error(`Fore Menu Page HTTP ${pageRes.status}`);
  const html = await pageRes.text();

  const tokenMatch = html.match(/["']wp-token["']\s*:\s*["']([^"']+)["']/);
  const token = tokenMatch?.[1];
  if (!token) throw new Error("Fore menu token tidak ditemukan di halaman");

  const apiRes = await fetch("https://api.fore.coffee/product/all_with_token", {
    headers: {
      "Content-Type": "application/json",
      "country-id": "1",
      "wp-token": token,
      "User-Agent": USER_AGENT,
    },
    cache: "no-store",
  });
  if (!apiRes.ok) throw new Error(`Fore Menu API HTTP ${apiRes.status}`);
  const json = (await apiRes.json()) as {
    payload?: Array<{
      pd_id?: string | number;
      pd_name?: string;
      cat_name?: string;
      pd_desc?: string;
      pd_img?: string;
    }>;
  };

  const payload = Array.isArray(json?.payload) ? json.payload : [];
  return payload
    .filter((p) => p?.pd_name)
    .map((p, idx) => ({
      id: `fore-menu-${String(p.pd_id ?? idx)}`,
      brand: "Fore" as const,
      name: String(p.pd_name).trim(),
      category: String(p.cat_name ?? "Coffee").trim(),
      description: p.pd_desc ? String(p.pd_desc).trim() : undefined,
      image: p.pd_img ? String(p.pd_img).trim() : undefined,
    }));
}

/** Run full scrape for all brands, returning structured status + merged outlets & menus */
export async function runFullScrape(): Promise<{
  sources: ScrapeBrandStatus[];
  outlets: OutletItem[];
  menus: ScrapedMenuItem[];
}> {
  const now = new Date().toISOString();
  const sources: ScrapeBrandStatus[] = [];
  const outlets: OutletItem[] = [];
  const menus: ScrapedMenuItem[] = [];

  const [kkOutRes, kkMenuRes, foreOutRes, foreMenuRes] =
    await Promise.allSettled([
      scrapeKopiKenanganOutlets(),
      scrapeKopiKenanganMenu(),
      scrapeForeOutlets(),
      scrapeForeMenu(),
    ]);

  // Kopi Kenangan
  const kkOutlets = kkOutRes.status === "fulfilled" ? kkOutRes.value : [];
  const kkMenus = kkMenuRes.status === "fulfilled" ? kkMenuRes.value : [];
  outlets.push(...kkOutlets);
  menus.push(...kkMenus);
  sources.push({
    brand: "Kopi Kenangan",
    status: kkOutlets.length > 0 || kkMenus.length > 0 ? "ok" : "error",
    outletCount: kkOutlets.length,
    menuCount: kkMenus.length,
    outletUrl: SCRAPE_SOURCES["Kopi Kenangan"].outletUrl,
    menuUrl: SCRAPE_SOURCES["Kopi Kenangan"].menuUrl,
    note:
      kkOutRes.status === "rejected"
        ? String(kkOutRes.reason)
        : kkMenuRes.status === "rejected"
          ? String(kkMenuRes.reason)
          : undefined,
    scrapedAt: now,
  });

  // Fore Coffee
  const foreOutlets = foreOutRes.status === "fulfilled" ? foreOutRes.value : [];
  const foreMenus = foreMenuRes.status === "fulfilled" ? foreMenuRes.value : [];
  outlets.push(...foreOutlets);
  menus.push(...foreMenus);
  sources.push({
    brand: "Fore",
    status: foreOutlets.length > 0 || foreMenus.length > 0 ? "ok" : "error",
    outletCount: foreOutlets.length,
    menuCount: foreMenus.length,
    outletUrl: SCRAPE_SOURCES.Fore.outletUrl,
    menuUrl: SCRAPE_SOURCES.Fore.menuUrl,
    note:
      foreOutRes.status === "rejected"
        ? String(foreOutRes.reason)
        : foreMenuRes.status === "rejected"
          ? String(foreMenuRes.reason)
          : undefined,
    scrapedAt: now,
  });

  // Tomoro Coffee — No Data Found (use curated Samarinda fallback for geolocation)
  outlets.push(
    ...CURATED_SAMARINDA_OUTLETS.filter((o) => o.brand === "Tomoro Coffee")
  );
  sources.push({
    brand: "Tomoro Coffee",
    status: "no_data_found",
    outletCount: 0,
    menuCount: 0,
    note: "No Data Found — dikelola manual (fallback outlet Samarinda aktif)",
    scrapedAt: now,
  });

  // Janji Jiwa — No Data Found (use curated Samarinda fallback for geolocation)
  outlets.push(
    ...CURATED_SAMARINDA_OUTLETS.filter((o) => o.brand === "Janji Jiwa")
  );
  sources.push({
    brand: "Janji Jiwa",
    status: "no_data_found",
    outletCount: 0,
    menuCount: 0,
    note: "No Data Found — dikelola manual (fallback outlet Samarinda aktif)",
    scrapedAt: now,
  });

  return { sources, outlets, menus };
}
