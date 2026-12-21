"use client";

import { useMemo } from "react";
import { BadgeCheck, Clock, ReceiptText, ShieldCheck } from "lucide-react";
import { SERVICE_FEE } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { useMounted } from "@/hooks/useMounted";

function getWitaStatus(): { isOpen: boolean; label: string; sub: string } {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
    const isOpen = hour >= 9 && hour < 21;
    return isOpen
      ? {
          isOpen: true,
          label: "Sedang Buka · Siap Order",
          sub: "09.00 – 21.00 WITA",
        }
      : {
          isOpen: false,
          label: "Mode Pre-Order · Buka 09.00",
          sub: "Diproses saat jam buka WITA",
        };
  } catch {
    return {
      isOpen: true,
      label: "Layanan Aktif Setiap Hari",
      sub: "09.00 – 21.00 WITA",
    };
  }
}

const GUARANTEES = [
  {
    icon: ReceiptText,
    title: "Struk Asli Outlet",
    desc: "Harga kasir resmi tanpa mark-up",
  },
  {
    icon: BadgeCheck,
    title: `Jasa Flat ${formatRupiah(SERVICE_FEE)}`,
    desc: "Transparan, tanpa biaya tersembunyi",
  },
  {
    icon: Clock,
    title: "Estimasi 15–30 Menit",
    desc: "Langsung diproses setelah konfirmasi",
  },
  {
    icon: ShieldCheck,
    title: "Konfirmasi Aman",
    desc: "Cek stok & total dulu di WA resmi",
  },
];

export function TrustStrip() {
  const mounted = useMounted();
  const status = useMemo(
    () =>
      mounted
        ? getWitaStatus()
        : {
            isOpen: true,
            label: "Layanan Aktif Setiap Hari",
            sub: "09.00 – 21.00 WITA",
          },
    [mounted]
  );

  return (
    <section
      aria-label="Jaminan dan status layanan"
      className="rounded-[24px] bg-canvas-elevated border border-line p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div className="inline-flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              status.isOpen ? "bg-success" : "bg-roast"
            }`}
          />
          <span className="text-[12.5px] font-semibold text-ink">
            {status.label}
          </span>
        </div>

        <span className="font-mono rounded-full bg-canvas-subtle border border-line px-3 py-1 text-[10.5px] text-ink-secondary">
          {status.sub} · Samarinda
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {GUARANTEES.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-2.5 min-w-0">
              <span className="h-8 w-8 rounded-full bg-sage/12 border border-sage/20 text-sage flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-ink leading-tight">
                  {item.title}
                </p>
                <p className="text-[11px] text-ink-secondary leading-snug mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
