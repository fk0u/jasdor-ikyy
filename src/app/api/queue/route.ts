import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminHeader } from "@/lib/products-store";
import { readQueueStatus, writeQueueStatus } from "@/lib/queue-store";

export const dynamic = "force-dynamic";

const queueSchema = z.object({
  isActive: z.boolean().default(true),
  level: z.enum(["normal", "busy", "crowded"]).default("normal"),
  queueCount: z.number().int().min(0).max(99).default(0),
  estimatedMinutes: z.number().int().min(5).max(180).default(15),
  note: z.string().trim().max(160).default(""),
});

export async function GET() {
  const queue = await readQueueStatus();
  return NextResponse.json(queue, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function PUT(request: Request) {
  if (!verifyAdminHeader(request)) {
    return NextResponse.json(
      { error: "Tidak memiliki akses admin." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = queueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data status antrian tidak valid." },
        { status: 400 }
      );
    }

    const { queue, writeResult } = await writeQueueStatus(parsed.data);
    return NextResponse.json({
      queue,
      persisted: writeResult.persisted,
      storageMode: writeResult.storageMode,
      warning: writeResult.warning,
    });
  } catch (err) {
    console.error("[PUT /api/queue]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan status antrian." },
      { status: 500 }
    );
  }
}
