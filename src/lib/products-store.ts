import { promises as fs } from "fs";
import path from "path";
import type { Product } from "@/types";
import { DEFAULT_ADMIN_PASSWORD } from "./constants";
import bundledSeed from "../../data/products.json";

export type StorageMode = "redis" | "file" | "readonly";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "products.json");
const REDIS_KEY = "ikyy-jasdor:products:v1";

/** In-memory cache used only when running on a read-only serverless host without Redis */
let memoryFallback: Product[] | null = null;

function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => {
    const orderA = a.sortOrder ?? 999;
    const orderB = b.sortOrder ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.name.localeCompare(b.name, "id");
  });
}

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

export function getConfiguredStorageMode(): StorageMode {
  if (getRedisConfig()) return "redis";
  if (process.env.VERCEL || process.env.NETLIFY) return "readonly";
  return "file";
}

function getBundledSeed(): Product[] {
  return sortProducts(bundledSeed as Product[]);
}

async function readFromRedis(): Promise<Product[] | null> {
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
    const parsed = JSON.parse(json.result);
    if (!Array.isArray(parsed)) return null;
    return sortProducts(parsed as Product[]);
  } catch (err) {
    console.error("[products-store] Redis read failed:", err);
    return null;
  }
}

async function writeToRedis(products: Product[]): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return false;

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(products)]),
      cache: "no-store",
    });
    return res.ok;
  } catch (err) {
    console.error("[products-store] Redis write failed:", err);
    return false;
  }
}

export async function readProducts(): Promise<Product[]> {
  // 1. Upstash Redis / Vercel KV (portable persistent DB for Vercel & Netlify)
  const cfg = getRedisConfig();
  if (cfg) {
    const remote = await readFromRedis();
    if (remote && remote.length > 0) {
      return remote;
    }
    // First run on fresh Redis -> seed automatically from bundled products.json
    const seed = getBundledSeed();
    await writeToRedis(seed);
    return seed;
  }

  // 2. If a previous write fell back to memory on read-only serverless, serve it
  if (memoryFallback && memoryFallback.length > 0) {
    return sortProducts(memoryFallback);
  }

  // 3. Local writable JSON file
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return sortProducts(parsed as Product[]);
    }
  } catch {
    // Fall back to static ES import seed (critical for Netlify/Vercel bundlers!)
  }

  // 4. Guaranteed static bundled seed fallback
  return getBundledSeed();
}

export interface WriteResult {
  persisted: boolean;
  storageMode: StorageMode;
  warning?: string;
}

export async function writeProducts(products: Product[]): Promise<WriteResult> {
  const sorted = sortProducts(products);

  // 1. Upstash Redis / Vercel KV
  if (getRedisConfig()) {
    const ok = await writeToRedis(sorted);
    if (ok) {
      return { persisted: true, storageMode: "redis" };
    }
    memoryFallback = sorted;
    return {
      persisted: false,
      storageMode: "readonly",
      warning:
        "Koneksi ke Redis gagal sementara. Perubahan disimpan sementara di memori — periksa env UPSTASH_REDIS_REST_URL / TOKEN atau gunakan Export JSON.",
    };
  }

  // 2. Local writable JSON file
  try {
    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(
      DATA_FILE_PATH,
      JSON.stringify(sorted, null, 2) + "\n",
      "utf-8"
    );
    memoryFallback = null;
    return { persisted: true, storageMode: "file" };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      memoryFallback = sorted;
      return {
        persisted: false,
        storageMode: "readonly",
        warning:
          "Server ini berjalan di mode read-only (Vercel/Netlify tanpa Redis). Perubahan tersimpan sementara — tambahkan env UPSTASH_REDIS_REST_URL & TOKEN agar permanen, atau gunakan tombol Export JSON.",
      };
    }
    throw err;
  }
}

export function verifyAdminHeader(request: Request): boolean {
  const provided = request.headers.get("x-admin-password")?.trim();
  if (!provided) return false;
  return provided === DEFAULT_ADMIN_PASSWORD;
}

export function slugifyProductId(brand: string, name: string): string {
  const base = `${brand}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base}-${Date.now().toString(36).slice(-4)}`;
}

export function getSeedProducts(): Product[] {
  return getBundledSeed();
}
