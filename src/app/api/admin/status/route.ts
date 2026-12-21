import { NextResponse } from "next/server";
import {
  getConfiguredStorageMode,
  verifyAdminHeader,
} from "@/lib/products-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  const storageMode = getConfiguredStorageMode();
  return NextResponse.json({
    storageMode,
    persistent: storageMode !== "readonly",
    runtime: process.env.NETLIFY
      ? "netlify"
      : process.env.VERCEL
        ? "vercel"
        : "node",
    hasRedisEnv: storageMode === "redis",
  });
}
