"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
} from "lucide-react";
import type { OutletItem, ScrapeBrandStatus, ScrapedMenuItem } from "@/types";
import { useUIStore } from "@/store/useUIStore";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ScraperPanelProps {
  adminPassword: string;
  onStorageWarning?: (warning: string | null) => void;
}

interface ScrapeApiSummary {
  updatedAt: string;
  sources: ScrapeBrandStatus[];
  totalOutlets: number;
  totalMenus: number;
  sampleOutlets: OutletItem[];
  sampleMenus: ScrapedMenuItem[];
  warning?: string;
}

export function ScraperPanel({
  adminPassword,
  onStorageWarning,
}: ScraperPanelProps) {
  const [data, setData] = useState<ScrapeApiSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    fetch("/api/scrape", {
      headers: { "x-admin-password": adminPassword },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json as ScrapeApiSummary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [adminPassword]);

  const handleRunScrape = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "x-admin-password": adminPassword },
      });
      const json = await res.json();
      if (!res.ok) {
        addToast({
          title: "Scrape gagal",
          description: json?.error || "Coba lagi sebentar.",
          variant: "error",
        });
        return;
      }
      setData(json as ScrapeApiSummary);
      onStorageWarning?.(json.warning ?? null);
      addToast({
        title: "Scrape selesai",
        description: `${json.totalOutlets} outlet & ${json.totalMenus} menu tersimpan.`,
        variant: "success",
      });
    } catch {
      addToast({
        title: "Koneksi gagal",
        description: "Tidak bisa menghubungi server scrape.",
        variant: "error",
      });
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[24px] bg-canvas-elevated border border-line p-8 text-center text-sm text-ink-secondary">
        Memuat status scraper...
      </div>
    );
  }

  return (
    <div className="space-y-phi-3">
      {/* Header & Action */}
      <section className="rounded-[24px] bg-canvas-elevated border border-line p-phi-3 sm:p-phi-4 flex flex-col sm:flex-row sm:items-center justify-between gap-phi-2">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-full bg-sage/12 border border-sage/25 text-sage flex items-center justify-center shrink-0">
            <Globe className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[17px] font-bold text-ink leading-tight">
              Scraper Outlet &amp; Menu Resmi
            </h2>
            <p className="text-[12px] text-ink-secondary mt-0.5">
              Mengambil data outlet (dengan koordinat GPS untuk pencarian
              terdekat) &amp; daftar menu dari website resmi brand.
            </p>
            {data && (
              <p className="font-mono text-[10.5px] text-ink-tertiary mt-1">
                Total tersimpan: {data.totalOutlets} outlet · {data.totalMenus}{" "}
                menu · Update{" "}
                {new Date(data.updatedAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            )}
          </div>
        </div>

        <Button
          type="button"
          onClick={handleRunScrape}
          isLoading={running}
          className="shrink-0"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span>{running ? "Scraping..." : "Scrape Sekarang"}</span>
        </Button>
      </section>

      {/* Per-Brand Scrape Status Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-phi-2">
        {(data?.sources ?? []).map((src) => {
          const isOk = src.status === "ok";
          const isNoData = src.status === "no_data_found";
          return (
            <div
              key={src.brand}
              className="rounded-[20px] bg-canvas-elevated border border-line p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BrandLogo brand={src.brand} size="sm" />
                  <p className="text-[14.5px] font-bold text-ink">
                    {src.brand}
                  </p>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold border",
                    isOk
                      ? "bg-success/12 text-success border-success/25"
                      : isNoData
                        ? "bg-canvas-subtle text-ink-secondary border-line"
                        : "bg-danger/12 text-danger border-danger/25"
                  )}
                >
                  {isOk ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {isOk
                    ? "Aktif"
                    : isNoData
                      ? "No Data Found"
                      : "Error"}
                </span>
              </div>

              {isNoData ? (
                <p className="text-[12px] text-ink-secondary">
                  No Data Found — tidak ada endpoint publik resmi. Data katalog
                  dikelola manual dan outlet Samarinda memakai koordinat kurasi.
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[12px] bg-canvas-subtle border border-line px-3 py-2">
                      <p className="font-mono text-[16px] font-bold text-ink">
                        {src.outletCount}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        Outlet (GPS)
                      </p>
                    </div>
                    <div className="rounded-[12px] bg-canvas-subtle border border-line px-3 py-2">
                      <p className="font-mono text-[16px] font-bold text-ink">
                        {src.menuCount}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        Menu Resmi
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {src.outletUrl && (
                      <a
                        href={src.outletUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sage hover:underline"
                      >
                        <span>Sumber Outlet</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {src.menuUrl && (
                      <a
                        href={src.menuUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sage hover:underline"
                      >
                        <span>Sumber Menu</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Samarinda Outlets Sample */}
      {data && data.sampleOutlets.length > 0 && (
        <section className="rounded-[22px] bg-canvas-elevated border border-line p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-ink inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-sage" />
              Contoh Outlet Samarinda Terscrape ({data.sampleOutlets.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.sampleOutlets.map((o) => (
              <div
                key={o.id}
                className="rounded-[14px] bg-canvas-subtle border border-line p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <BrandLogo brand={o.brand} size="xs" />
                  {o.lat !== null && o.lng !== null && (
                    <span className="font-mono text-[9.5px] text-ink-tertiary">
                      {o.lat.toFixed(4)}, {o.lng.toFixed(4)}
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] font-semibold text-ink truncate">
                  {o.name}
                </p>
                <p className="text-[11px] text-ink-secondary line-clamp-1">
                  {o.address}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
