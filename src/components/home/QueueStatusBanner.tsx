"use client";

import { useEffect, useState } from "react";
import { Clock, Flame, Users } from "lucide-react";
import type { QueueLevel, QueueStatus } from "@/types";
import { cn } from "@/lib/utils";

interface QueueStatusBannerProps {
  initialQueue?: QueueStatus | null;
  variant?: "card" | "compact";
  className?: string;
}

const LEVEL_META: Record<
  QueueLevel,
  {
    label: string;
    dot: string;
    badge: string;
    barColor: string;
    segments: number;
  }
> = {
  normal: {
    label: "Antrean Lancar",
    dot: "bg-success",
    badge: "bg-success/12 text-success border-success/25",
    barColor: "bg-success",
    segments: 1,
  },
  busy: {
    label: "Cukup Ramai",
    dot: "bg-roast",
    badge: "bg-roast/14 text-roast border-roast/30",
    barColor: "bg-roast",
    segments: 3,
  },
  crowded: {
    label: "Sedang Rame Banget",
    dot: "bg-danger",
    badge: "bg-danger/14 text-danger border-danger/30",
    barColor: "bg-danger",
    segments: 5,
  },
};

function formatRelativeUpdate(iso?: string): string {
  if (!iso) return "Baru diperbarui";
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (Number.isNaN(diffSec) || diffSec < 60) return "Baru saja";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  return "Hari ini";
}

export function QueueStatusBanner({
  initialQueue = null,
  variant = "card",
  className,
}: QueueStatusBannerProps) {
  const [queue, setQueue] = useState<QueueStatus | null>(initialQueue);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      fetch("/api/queue", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && data && typeof data === "object") {
            setQueue(data as QueueStatus);
          }
        })
        .catch(() => {});
    };

    if (!initialQueue) load();
    const timer = window.setInterval(load, 45000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [initialQueue]);

  if (!queue || !queue.isActive) return null;

  const meta = LEVEL_META[queue.level] ?? LEVEL_META.normal;
  const filledSegments =
    queue.level === "crowded"
      ? 5
      : queue.level === "busy"
        ? Math.min(4, Math.max(3, Math.ceil(queue.queueCount / 2)))
        : queue.queueCount === 0
          ? 1
          : 2;

  if (variant === "compact") {
    return (
      <div
        role="status"
        className={cn(
          "rounded-[16px] bg-canvas-subtle border border-line px-3.5 py-2.5 flex items-center justify-between gap-3",
          className
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={cn("h-2 w-2 rounded-full shrink-0", meta.dot)} />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-ink truncate">
              {meta.label}
              {queue.queueCount > 0
                ? ` · ${queue.queueCount} orderan aktif`
                : " · Siap langsung diproses"}
            </p>
            {queue.note && (
              <p className="text-[11px] text-ink-secondary truncate">
                {queue.note}
              </p>
            )}
          </div>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-canvas-elevated border border-line px-2.5 py-1 font-mono text-[10.5px] font-semibold text-ink">
          <Clock className="h-3 w-3 text-sage" />~{queue.estimatedMinutes}m
        </span>
      </div>
    );
  }

  return (
    <section
      aria-label="Status antrean orderan saat ini"
      className={cn(
        "rounded-[21px] bg-canvas-elevated border border-line p-phi-3 space-y-phi-2",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full shrink-0", meta.dot)} />
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-secondary font-semibold">
            Live Antrean Order
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
              meta.badge
            )}
          >
            {queue.level === "crowded" && <Flame className="h-3 w-3" />}
            {meta.label}
          </span>
        </div>

        <span className="font-mono text-[10px] text-ink-tertiary">
          Update {formatRelativeUpdate(queue.updatedAt)}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-phi-2">
        <div className="flex items-center gap-phi-3">
          <div className="flex items-center gap-2">
            <span className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-sage shrink-0">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[16px] font-bold text-ink leading-none tabular-nums">
                {queue.queueCount > 0 ? `${queue.queueCount} Antrean` : "0 Antrean"}
              </p>
              <p className="text-[11px] text-ink-secondary mt-1 leading-none">
                {queue.queueCount > 0
                  ? "Sedang diproses Kak Ikyy"
                  : "Order langsung diproses"}
              </p>
            </div>
          </div>

          <div className="h-7 w-px bg-line" aria-hidden="true" />

          <div>
            <p className="font-mono text-[16px] font-bold text-ink leading-none tabular-nums">
              ~{queue.estimatedMinutes} mnt
            </p>
            <p className="text-[11px] text-ink-secondary mt-1 leading-none">
              Estimasi tunggu
            </p>
          </div>
        </div>

        {/* 5-segment crowd intensity bar */}
        <div className="flex items-center gap-1.5 sm:w-36" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i < filledSegments ? meta.barColor : "bg-ink/12"
              )}
            />
          ))}
        </div>
      </div>

      {queue.note && (
        <p className="pt-2 border-t border-line text-[12px] text-ink-secondary leading-relaxed">
          <span className="font-semibold text-ink">Info Kak Ikyy:</span>{" "}
          {queue.note}
        </p>
      )}
    </section>
  );
}
