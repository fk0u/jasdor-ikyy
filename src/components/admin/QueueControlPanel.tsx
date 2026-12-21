"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Flame,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Users,
} from "lucide-react";
import type { QueueLevel, QueueStatus } from "@/types";
import { useUIStore } from "@/store/useUIStore";
import { QueueStatusBanner } from "@/components/home/QueueStatusBanner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

interface QueueControlPanelProps {
  adminPassword: string;
  onStorageWarning?: (warning: string | null) => void;
  onQueueChange?: (queue: QueueStatus) => void;
}

const PRESETS: {
  level: QueueLevel;
  label: string;
  desc: string;
  defaultCount: number;
  defaultMinutes: number;
}[] = [
  {
    level: "normal",
    label: "Lancar",
    desc: "Sepi / langsung diproses",
    defaultCount: 0,
    defaultMinutes: 15,
  },
  {
    level: "busy",
    label: "Cukup Ramai",
    desc: "Ada beberapa orderan masuk",
    defaultCount: 4,
    defaultMinutes: 25,
  },
  {
    level: "crowded",
    label: "Rame Banget",
    desc: "Antrean padat / butuh sabar",
    defaultCount: 8,
    defaultMinutes: 40,
  },
];

const MINUTE_STEPS = [10, 15, 20, 30, 45, 60];

export function QueueControlPanel({
  adminPassword,
  onStorageWarning,
  onQueueChange,
}: QueueControlPanelProps) {
  const [queue, setQueue] = useState<QueueStatus>({
    isActive: true,
    level: "normal",
    queueCount: 0,
    estimatedMinutes: 15,
    note: "",
    updatedAt: new Date().toISOString(),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    fetch("/api/queue", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === "object") {
          setQueue(data as QueueStatus);
          onQueueChange?.(data as QueueStatus);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [onQueueChange]);

  const saveQueue = async (next: QueueStatus, toastTitle?: string) => {
    setSaving(true);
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
      const json = await res.json();
      if (!res.ok) {
        addToast({
          title: "Gagal update antrian",
          description: json?.error || "Coba lagi sebentar.",
          variant: "error",
        });
        return;
      }
      if (json.queue) {
        setQueue(json.queue as QueueStatus);
        onQueueChange?.(json.queue as QueueStatus);
      }
      onStorageWarning?.(json.warning ?? null);
      addToast({
        title: toastTitle || "Status antrian diperbarui",
        description: `${next.queueCount} antrean · estimasi ~${next.estimatedMinutes} menit`,
        variant: "success",
      });
    } catch {
      addToast({
        title: "Koneksi gagal",
        description: "Periksa koneksi internet lalu coba lagi.",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    const next: QueueStatus = {
      ...queue,
      isActive: true,
      level: preset.level,
      queueCount: preset.defaultCount,
      estimatedMinutes: preset.defaultMinutes,
    };
    setQueue(next);
    saveQueue(next, `Status diubah: ${preset.label}`);
  };

  const adjustCount = (delta: number) => {
    const nextCount = Math.max(0, Math.min(99, queue.queueCount + delta));
    const nextLevel: QueueLevel =
      nextCount >= 7 ? "crowded" : nextCount >= 3 ? "busy" : "normal";
    const nextMinutes =
      nextCount >= 7 ? 40 : nextCount >= 3 ? 25 : 15;
    const next: QueueStatus = {
      ...queue,
      queueCount: nextCount,
      level: nextLevel,
      estimatedMinutes: nextMinutes,
    };
    setQueue(next);
    saveQueue(next, `Antrean: ${nextCount} order`);
  };

  if (loading) {
    return (
      <div className="rounded-[24px] bg-canvas-elevated border border-line p-8 text-center text-sm text-ink-secondary">
        Memuat status antrian...
      </div>
    );
  }

  return (
    <div className="space-y-phi-3">
      {/* Live Customer Preview */}
      <div className="space-y-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage font-semibold">
          Tampilan di Halaman Pelanggan
        </p>
        {queue.isActive ? (
          <QueueStatusBanner initialQueue={queue} />
        ) : (
          <div className="rounded-[18px] bg-canvas-subtle border border-line p-4 text-[12.5px] text-ink-secondary">
            Banner antrian sedang disembunyikan dari pelanggan.
          </div>
        )}
      </div>

      {/* Main Control Card */}
      <section className="rounded-[24px] bg-canvas-elevated border border-line p-phi-3 sm:p-phi-4 space-y-phi-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-full bg-sage/12 border border-sage/25 text-sage flex items-center justify-center">
              <Users className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold text-ink leading-tight">
                Kontrol Antrian Real-Time
              </h2>
              <p className="text-[11.5px] text-ink-secondary">
                1 ketukan langsung tampil di Home &amp; Keranjang pelanggan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = { ...queue, isActive: !queue.isActive };
              setQueue(next);
              saveQueue(
                next,
                next.isActive ? "Banner antrian aktif" : "Banner antrian disembunyikan"
              );
            }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12px] font-semibold border transition-colors",
              queue.isActive
                ? "bg-success/15 border-success/30 text-success"
                : "bg-canvas-subtle border-line text-ink-secondary"
            )}
          >
            {queue.isActive ? "● Aktif di Aplikasi" : "○ Disembunyikan"}
          </button>
        </div>

        {/* 1-Tap Quick Presets */}
        <div className="space-y-2">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-tertiary font-semibold">
            Preset Cepat (1 Klik)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PRESETS.map((p) => {
              const active = queue.level === p.level;
              return (
                <button
                  key={p.level}
                  type="button"
                  disabled={saving}
                  onClick={() => applyPreset(p)}
                  className={cn(
                    "rounded-[18px] p-3.5 border text-left transition-colors",
                    active
                      ? "bg-sage border-sage text-canvas"
                      : "bg-canvas-subtle border-line text-ink hover:border-line-strong"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold inline-flex items-center gap-1.5">
                      {p.level === "crowded" && <Flame className="h-3.5 w-3.5" />}
                      {p.label}
                    </span>
                    {active && <Check className="h-4 w-4" strokeWidth={2.6} />}
                  </div>
                  <p
                    className={cn(
                      "text-[11.5px] mt-1",
                      active ? "text-canvas/80" : "text-ink-secondary"
                    )}
                  >
                    {p.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Queue Counter + Quick Reset */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-phi-3">
          <div className="rounded-[18px] bg-canvas-subtle border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-ink">
                Jumlah Antrean Order
              </p>
              <button
                type="button"
                disabled={saving || queue.queueCount === 0}
                onClick={() => {
                  const next: QueueStatus = {
                    ...queue,
                    queueCount: 0,
                    level: "normal",
                    estimatedMinutes: 15,
                  };
                  setQueue(next);
                  saveQueue(next, "Antrean direset ke 0");
                }}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-secondary hover:text-ink disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                Reset 0
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={saving || queue.queueCount <= 0}
                onClick={() => adjustCount(-1)}
                aria-label="Kurangi antrean"
                className="h-12 w-12 rounded-full bg-canvas-elevated border border-line text-ink flex items-center justify-center hover:border-sage/50 active:scale-95 disabled:opacity-35 transition-all"
              >
                <Minus className="h-5 w-5" />
              </button>

              <div className="text-center">
                <p className="font-mono text-[32px] font-bold text-ink leading-none tabular-nums">
                  {queue.queueCount}
                </p>
                <p className="text-[11px] text-ink-secondary mt-1">
                  orderan aktif
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => adjustCount(1)}
                aria-label="Tambah antrean"
                className="h-12 w-12 rounded-full bg-sage text-canvas flex items-center justify-center hover:bg-sage-hover active:scale-95 disabled:opacity-35 transition-all"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Estimated Wait Time */}
          <div className="rounded-[18px] bg-canvas-subtle border border-line p-4 space-y-3">
            <p className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-sage" />
              Estimasi Tunggu (Menit)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {MINUTE_STEPS.map((mins) => {
                const active = queue.estimatedMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      setQueue((q) => ({ ...q, estimatedMinutes: mins }))
                    }
                    className={cn(
                      "h-10 rounded-full border font-mono text-[12.5px] font-semibold transition-colors",
                      active
                        ? "bg-sage border-sage text-canvas"
                        : "bg-canvas-elevated border-line text-ink-secondary hover:text-ink"
                    )}
                  >
                    ~{mins}m
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Optional Note + Save */}
        <div className="space-y-2">
          <label
            htmlFor="queue-note"
            className="text-[13px] font-semibold text-ink"
          >
            Catatan Singkat untuk Pelanggan{" "}
            <span className="text-ink-tertiary font-normal">(opsional)</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Input
              id="queue-note"
              value={queue.note}
              maxLength={160}
              onChange={(e) =>
                setQueue((q) => ({ ...q, note: e.target.value }))
              }
              placeholder="Contoh: Antrean Fore Big Mall lagi padat, sabar ya kak!"
              className="flex-1"
            />
            <Button
              type="button"
              isLoading={saving}
              onClick={() => saveQueue(queue)}
              className="sm:w-44 shrink-0"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>Simpan Info</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
