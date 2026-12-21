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
          sub: "Order diproses jam buka WITA",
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
    desc: "Harga resmi kasir tanpa mark-up",
    tone: "bg-espresso-soft text-espresso",
  },
  {
    icon: BadgeCheck,
    title: `Jasa Flat ${formatRupiah(SERVICE_FEE)}`,
    desc: "Transparan, tanpa biaya tersembunyi",
    tone: "bg-gold-soft text-[#7B590F]",
  },
  {
    icon: Clock,
    title: "Estimasi 15–30 Menit",
    desc: "Diproses langsung setelah konfirmasi",
    tone: "bg-roast-soft text-roast",
  },
  {
    icon: ShieldCheck,
    title: "Konfirmasi Aman",
    desc: "Cek stok & total dulu di WA resmi",
    tone: "bg-success-soft text-success",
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
      className="rounded-[26px] bg-white border border-ink/[0.06] shadow-card p-4 sm:p-5 space-y-4"
    >
      {/* Live Operational Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-ink/[0.06]">
        <div className="inline-flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${
                status.isOpen ? "bg-success" : "bg-gold"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                status.isOpen ? "bg-success" : "bg-gold"
              }`}
            />
          </span>
          <span className="text-[12.5px] font-bold text-ink">
            {status.label}
          </span>
        </div>

        <span className="rounded-full bg-cream-100 border border-ink/[0.06] px-3 py-1 text-[11px] font-semibold text-ink-secondary">
          {status.sub} · Area Samarinda
        </span>
      </div>

      {/* 4 Concrete Credibility Pillars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {GUARANTEES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-2.5 min-w-0"
            >
              <span
                className={`h-9 w-9 rounded-[12px] flex items-center justify-center shrink-0 ${item.tone}`}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-ink leading-tight">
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
