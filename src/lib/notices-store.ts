import { promises as fs } from "fs";
import path from "path";
import type { BrandNotice } from "@/types";
import { BRANDS } from "./constants";
import type { StorageMode, WriteResult } from "./products-store";
import bundledNotices from "../../data/notices.json";

const NOTICES_FILE_PATH = path.join(process.cwd(), "data", "notices.json");
const REDIS_KEY = "ikyy-jasdor:brand-notices:v1";

let memoryNotices: BrandNotice[] | null = null;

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

function normalizeNotices(input: BrandNotice[]): BrandNotice[] {
  const map = new Map(input.map((n) => [n.brand, n]));
  return BRANDS.map((b) => {
    const found = map.get(b.name);
    if (found) return found;
    return {
      brand: b.name,
      title: "",
      message: "",
      variant: "info" as const,
      isActive: false,
      updatedAt: new Date().toISOString(),
    };
  });
}

function getBundledSeed(): BrandNotice[] {
  return normalizeNotices(bundledNotices as BrandNotice[]);
}

async function readFromRedis(): Promise<BrandNotice[] | null> {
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
    return normalizeNotices(parsed as BrandNotice[]);
  } catch (err) {
    console.error("[notices-store] Redis read failed:", err);
    return null;
  }
}

async function writeToRedis(notices: BrandNotice[]): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(notices)]),
      cache: "no-store",
    });
    return res.ok;
  } catch (err) {
    console.error("[notices-store] Redis write failed:", err);
    return false;
  }
}

export async function readNotices(): Promise<BrandNotice[]> {
  if (getRedisConfig()) {
    const remote = await readFromRedis();
    if (remote) return remote;
    const seed = getBundledSeed();
    await writeToRedis(seed);
    return seed;
  }

  if (memoryNotices) return normalizeNotices(memoryNotices);

  try {
    const raw = await fs.readFile(NOTICES_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return normalizeNotices(parsed as BrandNotice[]);
    }
  } catch {
    // Fallback to bundled seed
  }

  return getBundledSeed();
}

export async function writeNotices(notices: BrandNotice[]): Promise<WriteResult> {
  const normalized = normalizeNotices(
    notices.map((n) => ({
      ...n,
      updatedAt: new Date().toISOString(),
    }))
  );

  if (getRedisConfig()) {
    const ok = await writeToRedis(normalized);
    if (ok) return { persisted: true, storageMode: "redis" as StorageMode };
    memoryNotices = normalized;
    return {
      persisted: false,
      storageMode: "readonly" as StorageMode,
      warning:
        "Koneksi Redis gagal sementara. Pemberitahuan disimpan di memori — periksa env Redis kamu.",
    };
  }

  try {
    await fs.mkdir(path.dirname(NOTICES_FILE_PATH), { recursive: true });
    await fs.writeFile(
      NOTICES_FILE_PATH,
      JSON.stringify(normalized, null, 2) + "\n",
      "utf-8"
    );
    memoryNotices = null;
    return { persisted: true, storageMode: "file" as StorageMode };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      memoryNotices = normalized;
      return {
        persisted: false,
        storageMode: "readonly" as StorageMode,
        warning:
          "Server berjalan read-only (Vercel/Netlify tanpa Redis). Perubahan pemberitahuan tersimpan sementara — tambahkan env UPSTASH_REDIS_REST_URL & TOKEN agar permanen.",
      };
    }
    throw err;
  }
}
