import { promises as fs } from "fs";
import path from "path";
import type { QueueLevel, QueueStatus } from "@/types";
import type { StorageMode, WriteResult } from "./products-store";
import bundledQueue from "../../data/queue.json";

const QUEUE_FILE_PATH = path.join(process.cwd(), "data", "queue.json");
const REDIS_KEY = "ikyy-jasdor:queue-status:v1";

let memoryQueue: QueueStatus | null = null;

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

function normalizeQueue(raw: Partial<QueueStatus> | null | undefined): QueueStatus {
  const validLevels: QueueLevel[] = ["normal", "busy", "crowded"];
  const level: QueueLevel =
    raw?.level && validLevels.includes(raw.level) ? raw.level : "normal";
  const queueCount = Math.max(
    0,
    Math.min(99, Math.round(Number(raw?.queueCount ?? 0) || 0))
  );
  const estimatedMinutes = Math.max(
    5,
    Math.min(180, Math.round(Number(raw?.estimatedMinutes ?? 15) || 15))
  );
  return {
    isActive: typeof raw?.isActive === "boolean" ? raw.isActive : true,
    level,
    queueCount,
    estimatedMinutes,
    note: typeof raw?.note === "string" ? raw.note.trim().slice(0, 160) : "",
    updatedAt:
      typeof raw?.updatedAt === "string" && raw.updatedAt
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

function getBundledSeed(): QueueStatus {
  return normalizeQueue(bundledQueue as Partial<QueueStatus>);
}

async function readFromRedis(): Promise<QueueStatus | null> {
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
    return normalizeQueue(JSON.parse(json.result) as Partial<QueueStatus>);
  } catch (err) {
    console.error("[queue-store] Redis read failed:", err);
    return null;
  }
}

async function writeToRedis(queue: QueueStatus): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(queue)]),
      cache: "no-store",
    });
    return res.ok;
  } catch (err) {
    console.error("[queue-store] Redis write failed:", err);
    return false;
  }
}

export async function readQueueStatus(): Promise<QueueStatus> {
  if (getRedisConfig()) {
    const remote = await readFromRedis();
    if (remote) return remote;
    const seed = getBundledSeed();
    await writeToRedis(seed);
    return seed;
  }

  if (memoryQueue) return normalizeQueue(memoryQueue);

  try {
    const raw = await fs.readFile(QUEUE_FILE_PATH, "utf-8");
    return normalizeQueue(JSON.parse(raw) as Partial<QueueStatus>);
  } catch {
    return getBundledSeed();
  }
}

export async function writeQueueStatus(
  input: Omit<QueueStatus, "updatedAt">
): Promise<{ queue: QueueStatus; writeResult: WriteResult }> {
  const next = normalizeQueue({
    ...input,
    updatedAt: new Date().toISOString(),
  });

  if (getRedisConfig()) {
    const ok = await writeToRedis(next);
    if (ok) {
      return {
        queue: next,
        writeResult: { persisted: true, storageMode: "redis" as StorageMode },
      };
    }
    memoryQueue = next;
    return {
      queue: next,
      writeResult: {
        persisted: false,
        storageMode: "readonly" as StorageMode,
        warning:
          "Koneksi Redis gagal sementara. Status antrian disimpan di memori.",
      },
    };
  }

  try {
    await fs.mkdir(path.dirname(QUEUE_FILE_PATH), { recursive: true });
    await fs.writeFile(
      QUEUE_FILE_PATH,
      JSON.stringify(next, null, 2) + "\n",
      "utf-8"
    );
    memoryQueue = null;
    return {
      queue: next,
      writeResult: { persisted: true, storageMode: "file" as StorageMode },
    };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      memoryQueue = next;
      return {
        queue: next,
        writeResult: {
          persisted: false,
          storageMode: "readonly" as StorageMode,
          warning:
            "Server berjalan read-only. Status antrian tersimpan sementara di memori.",
        },
      };
    }
    throw err;
  }
}
