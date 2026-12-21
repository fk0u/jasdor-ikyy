import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminHeader } from "@/lib/products-store";
import { readNotices, writeNotices } from "@/lib/notices-store";
import { brandEnum } from "@/lib/validation";

export const dynamic = "force-dynamic";

const noticeItemSchema = z.object({
  brand: brandEnum,
  title: z.string().trim().max(80).default(""),
  message: z.string().trim().max(400).default(""),
  variant: z.enum(["info", "success", "warning"]).default("info"),
  isActive: z.boolean().default(false),
});

export async function GET() {
  const notices = await readNotices();
  return NextResponse.json(notices);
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

    // Allow updating a single notice object OR the full array
    const current = await readNotices();
    if (Array.isArray(body?.notices) || Array.isArray(body)) {
      const list = Array.isArray(body) ? body : body.notices;
      const parsed = z.array(noticeItemSchema).safeParse(list);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Format pemberitahuan tidak valid." },
          { status: 400 }
        );
      }
      const res = await writeNotices(parsed.data);
      const updated = await readNotices();
      return NextResponse.json({
        notices: updated,
        persisted: res.persisted,
        storageMode: res.storageMode,
        warning: res.warning,
      });
    }

    const parsed = noticeItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Format pemberitahuan tidak valid." },
        { status: 400 }
      );
    }

    const next = current.map((item) =>
      item.brand === parsed.data.brand ? { ...item, ...parsed.data } : item
    );
    const res = await writeNotices(next);
    const updated = await readNotices();
    return NextResponse.json({
      notices: updated,
      persisted: res.persisted,
      storageMode: res.storageMode,
      warning: res.warning,
    });
  } catch (err) {
    console.error("[PUT /api/notices]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pemberitahuan brand." },
      { status: 500 }
    );
  }
}
