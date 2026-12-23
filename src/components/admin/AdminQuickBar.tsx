"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, RotateCcw, Users } from "lucide-react";
import type { QueueLevel, QueueStatus } from "@/types";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";

interface AdminQuickBarProps {
  adminPassword: string;
  inactiveCount: number;
  onAddProduct: () => void;
  onRestoreAllInactive: () => Promise<void>;
  onQueueCountSync?: (count: number) => void;
}

/**
 * Mobile-first Admin Quick Action Bar:
 * 1-tap live queue stepper (- / +), 1-tap restore all out-of-stock items, and + Add Menu.
 */
export function AdminQuickBar({
  adminPassword,
  inactiveCount,
  onAddProduct,
  onRestoreAllInactive,
  onQueueCountSync,
}: AdminQuickBarProps) {
  const [queue, setQueue] = useState<QueueStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    fetch("/api/queue", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d === "object") {
          const q = d as QueueStatus;
          setQueue(q);
          onQueueCountSync?.(q.queueCount);
        }
      })
      .catch(() => {});
  }, [onQueueCountSync]);

  const stepQueue = async (delta: number) => {
    if (!queue || busy) return;
    const nextCount = Math.max(0, Math.min(99, queue.queueCount + delta));
    const nextLevel: QueueLevel =
      nextCount >= 7 ? "crowded" : nextCount >= 3 ? "busy" : "normal";
    const nextMinutes = nextCount >= 7 ? 40 : nextCount >= 3 ? 25 : 15;
    const next: QueueStatus = {
      ...queue,
      isActive: true,
      queueCount: nextCount,
      level: nextLevel,
      estimatedMinutes: nextMinutes,
    };

    setBusy(true);
    setQueue(next);
    onQueueCountSync?.(nextCount);
    try {
      const res = await fetch("/api/queue", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          isActive: next.isActive,
          level: next.level,
          queueCount: next.queueCount,
          estimatedMinutes: next.estimatedMinutes,
          note: next.note,
        }),
      });
      if (res.ok) {
        addToast({
          title: `Antrean: ${nextCount} order`,
          description: `Estimasi ~${nextMinutes} menit`,
          variant: "success",
        });
      }
    } catch {
      addToast({ title: "Gagal update antrean", variant: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label="Kontrol cepat admin"
      className="rounded-[22px] bg-canvas-elevated border border-line p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
    >
      {/* 1-Tap Live Queue Mini Stepper */}
      <div className="flex items-center gap-3">
        <span className="h-9 w-9 rounded-full bg-sage/12 border border-sage/25 text-sage flex items-center justify-center shrink-0">
          <Users className="h-4 w-4" />
        </span>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-tertiary font-semibold">
            Antrean Live
          </p>
          <p className="text-[13px] font-bold text-ink leading-tight">
            {queue ? `${queue.queueCount} order · ~${queue.estimatedMinutes}m` : "..."}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full bg-canvas-subtle border border-line p-0.5 ml-1">
          <button
            type="button"
            disabled={busy || !queue || queue.queueCount <= 0}
            onClick={() => stepQueue(-1)}
            aria-label="Kurangi 1 antrean"
            className="h-8 w-8 rounded-full bg-canvas-elevated text-ink flex items-center justify-center hover:border-sage disabled:opacity-35 active:scale-90 transition-all"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            disabled={busy || !queue}
            onClick={() => stepQueue(1)}
            aria-label="Tambah 1 antrean"
            className="h-8 w-8 rounded-full bg-sage text-canvas flex items-center justify-center hover:bg-sage-hover disabled:opacity-35 active:scale-90 transition-all"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Quick Actions: Restore Out-of-Stock + Add Product */}
      <div className="flex flex-wrap items-center gap-2">
        {inactiveCount > 0 && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            isLoading={restoring}
            onClick={async () => {
              setRestoring(true);
              try {
                await onRestoreAllInactive();
              } finally {
                setRestoring(false);
              }
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Aktifkan {inactiveCount} Menu Habis</span>
          </Button>
        )}

        <Button type="button" size="sm" onClick={onAddProduct}>
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Menu</span>
        </Button>
      </div>
    </section>
  );
}
