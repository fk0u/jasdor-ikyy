"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ChevronDown, MapPin } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { APP_NAME } from "@/lib/constants";

interface StickyHeaderProps {
  showOutlet?: boolean;
}

function getWitaStatus(): { isOpen: boolean; label: string } {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      hour12: false,
    });
    const hour = Number(
      formatter.formatToParts(new Date()).find((p) => p.type === "hour")
        ?.value ?? 12
    );
    return hour >= 9 && hour < 21
      ? { isOpen: true, label: "Sedang Buka · 09.00–21.00" }
      : { isOpen: false, label: "Pre-Order · Buka 09.00" };
  } catch {
    return { isOpen: true, label: "Buka 09.00–21.00 WITA" };
  }
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 text-sage"
    >
      <path
        d="M14 3.5C8.8 3.5 5 7.7 5 13.6c0 5.6 3.7 10.9 9 10.9s9-5.3 9-10.9C23 7.7 19.2 3.5 14 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M14.4 4.2c-2.6 3.2-2.7 7.1-.1 10.2 2.5 3.1 2.4 6.6-.4 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StickyHeader({ showOutlet = true }: StickyHeaderProps) {
  const mounted = useMounted();
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);

  const status = useMemo(
    () =>
      mounted
        ? getWitaStatus()
        : { isOpen: true, label: "Buka 09.00–21.00 WITA" },
    [mounted]
  );

  return (
    <header className="sticky top-0 z-40 glass-header safe-top">
      <div className="mx-auto max-w-6xl px-phi-3 sm:px-phi-4 py-phi-2 flex items-center justify-between gap-phi-2">
        {/* Left: Brand Mark + City & Live Open Status */}
        <div className="flex items-center gap-phi-2 min-w-0">
          <Link
            href="/"
            className="h-10 w-10 rounded-full bg-canvas-subtle border border-line flex items-center justify-center shrink-0 hover:border-sage/45 transition-colors"
            aria-label={APP_NAME}
          >
            <BrandMark />
          </Link>

          {showOutlet ? (
            <button
              type="button"
              onClick={() => setOutletSheetOpen(true)}
              className="min-w-0 text-left group py-0.5"
            >
              <div className="flex items-center gap-1.5">
                <MapPin
                  className="h-3.5 w-3.5 text-sage shrink-0"
                  strokeWidth={2.2}
                />
                <span className="text-[14px] font-bold tracking-[-0.02em] text-ink leading-none">
                  Samarinda
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-tertiary group-hover:translate-y-0.5 transition-transform shrink-0" />
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    status.isOpen ? "bg-success" : "bg-roast"
                  }`}
                />
                <span className="font-mono text-[10.5px] text-ink-secondary truncate leading-none">
                  {status.label}
                </span>
              </div>
            </button>
          ) : (
            <Link href="/" className="min-w-0">
              <p className="text-[14px] font-bold tracking-[-0.02em] text-ink leading-none">
                {APP_NAME}
              </p>
              <p className="mt-1 font-mono text-[10.5px] text-ink-secondary leading-none">
                Samarinda · {status.label}
              </p>
            </Link>
          )}
        </div>

        {/* Right: Clean Theme Toggle only (Cart & Account live in Bottom Dock) */}
        <div className="flex items-center shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
