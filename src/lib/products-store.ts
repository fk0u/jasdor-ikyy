import { promises as fs } from "fs";
import path from "path";
import type { Product } from "@/types";
import { DEFAULT_ADMIN_PASSWORD } from "./constants";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "products.json");

function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => {
    const orderA = a.sortOrder ?? 999;
    const orderB = b.sortOrder ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.name.localeCompare(b.name, "id");
  });
}

export async function readProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortProducts(parsed as Product[]);
  } catch (err) {
    console.error("[products-store] Failed to read products.json:", err);
    return [];
  }
}

export interface WriteResult {
  persisted: boolean;
  warning?: string;
}

export async function writeProducts(products: Product[]): Promise<WriteResult> {
  const sorted = sortProducts(products);
  try {
    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(
      DATA_FILE_PATH,
      JSON.stringify(sorted, null, 2) + "\n",
      "utf-8"
    );
    return { persisted: true };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      return {
        persisted: false,
        warning:
          "Filesystem server bersifat read-only (misalnya Vercel). Perubahan disimpan sementara di browser — gunakan Export JSON untuk memperbarui data/products.json di repo.",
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
