import { promises as fs } from "fs";
import path from "path";
import type { OutletsStoreData } from "@/types";
import type { StorageMode, WriteResult } from "./products-store";
import { CURATED_SAMARINDA_OUTLETS, SCRAPE_SOURCES } from "./scraper";

const OUTLETS_FILE_PATH = path.join(process.cwd(), "data", "outlets.json");
const REDIS_KEY = "ikyy-jasdor:outlets-scrape:v1";

let memoryOutlets: OutletsStoreData | null = null;

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function getDefaultSeed(): OutletsStoreData {
  const now = new Date().toISOString();
  return {
    updatedAt: now,
    sources: [
      {
        brand: "Kopi Kenangan",
        status: "ok",
        outletCount: 0,
        menuCount: 0,
        outletUrl: SCRAPE_SOURCES["Kopi Kenangan"].outletUrl,
        menuUrl: SCRAPE_SOURCES["Kopi Kenangan"].menuUrl,
        scrapedAt: now,
      },
      {
        brand: "Fore",
        status: "ok",
        outletCount: 0,
        menuCount: 0,
        outletUrl: SCRAPE_SOURCES.Fore.outletUrl,
        menuUrl: SCRAPE_SOURCES.Fore.menuUrl,
        scrapedAt: now,
      },
      {
        brand: "Tomoro Coffee",
        status: "no_data_found",
        outletCount: 0,
        menuCount: 0,
        note: "No Data Found — dikelola manual",
        scrapedAt: now,
      },
      {
        brand: "Janji Jiwa",
        status: "no_data_found",
        outletCount: 0,
        menuCount: 0,
        note: "No Data Found — dikelola manual",
        scrapedAt: now,
      },
    ],
    outlets: CURATED_SAMARINDA_OUTLETS,
    menus: [],
  };
}

async function readFromRedis(): Promise<OutletsStoreData | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | null };
    if (!json?.result) return null;
    return JSON.parse(json.result) as OutletsStoreData;
  } catch (err) {
    console.error("[outlets-store] Redis read failed:", err);
    return null;
  }
}

async function writeToRedis(data: OutletsStoreData): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(data)]),
      cache: "no-store",
    });
    return res.ok;
  } catch (err) {
    console.error("[outlets-store] Redis write failed:", err);
    return false;
  }
}

export async function readOutletsData(): Promise<OutletsStoreData> {
  if (getRedisConfig()) {
    const remote = await readFromRedis();
    if (remote) return remote;
  }
  if (memoryOutlets) return memoryOutlets;

  try {
    const raw = await fs.readFile(OUTLETS_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as OutletsStoreData;
    if (parsed && Array.isArray(parsed.outlets)) {
      return parsed;
    }
  } catch {
    // Fall through to default seed
  }
  return getDefaultSeed();
}

export async function writeOutletsData(
  data: OutletsStoreData
): Promise<WriteResult> {
  if (getRedisConfig()) {
    const ok = await writeToRedis(data);
    if (ok) return { persisted: true, storageMode: "redis" as StorageMode };
    memoryOutlets = data;
    return {
      persisted: false,
      storageMode: "readonly" as StorageMode,
      warning: "Koneksi Redis gagal sementara. Data scrape disimpan di memori.",
    };
  }

  try {
    await fs.mkdir(path.dirname(OUTLETS_FILE_PATH), { recursive: true });
    await fs.writeFile(
      OUTLETS_FILE_PATH,
      JSON.stringify(data, null, 2) + "\n",
      "utf-8"
    );
    memoryOutlets = null;
    return { persisted: true, storageMode: "file" as StorageMode };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      memoryOutlets = data;
      return {
        persisted: false,
        storageMode: "readonly" as StorageMode,
        warning:
          "Server berjalan read-only. Data scrape tersimpan sementara di memori.",
      };
    }
    throw err;
  }
}
