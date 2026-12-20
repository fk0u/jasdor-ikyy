import { NextResponse } from "next/server";
import { DEFAULT_ADMIN_PASSWORD } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const provided = body?.password?.trim() ?? "";

    if (!provided || provided !== DEFAULT_ADMIN_PASSWORD) {
      return NextResponse.json(
        { ok: false, message: "Password admin salah." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format request tidak valid." },
      { status: 400 }
    );
  }
}
