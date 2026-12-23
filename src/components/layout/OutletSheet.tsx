"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Loader2,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { POPULAR_OUTLETS } from "@/lib/constants";
import { formatDistance } from "@/lib/scraper";
import { useUIStore } from "@/store/useUIStore";
import { useDebounce } from "@/hooks/useDebounce";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { OutletItem } from "@/types";
import { cn } from "@/lib/utils";

interface OutletWithDistance extends OutletItem {
  distanceKm?: number | null;
}

export function OutletSheet() {
  const isOpen = useUIStore((s) => s.isOutletSheetOpen);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const setSelectedOutlet = useUIStore((s) => s.setSelectedOutlet);
  const setOpen = useUIStore((s) => s.setOutletSheetOpen);
  const addToast = useUIStore((s) => s.addToast);

  const [query, setQuery] = useState("");
  const [customOutlet, setCustomOutlet] = useState("");
  const [outletError, setOutletError] = useState<string | null>(null);

  const [outlets, setOutlets] = useState<OutletWithDistance[]>([]);
  const [loadingOutlets, setLoadingOutlets] = useState(false);
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const debouncedQuery = useDebounce(query, 200);

  const fetchOutlets = useCallback(
    async (opts?: { q?: string; lat?: number; lng?: number }) => {
      setLoadingOutlets(true);
      try {
        const params = new URLSearchParams({ limit: "30" });
        if (opts?.q?.trim()) params.set("q", opts.q.trim());
        if (typeof opts?.lat === "number" && typeof opts?.lng === "number") {
          params.set("lat", String(opts.lat));
          params.set("lng", String(opts.lng));
        }
        const res = await fetch(`/api/outlets?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { outlets?: OutletWithDistance[] };
        if (Array.isArray(json.outlets)) {
          setOutlets(json.outlets);
        }
      } catch {
        // Keep fallback popular outlets
      } finally {
        setLoadingOutlets(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!isOpen) return;
    fetchOutlets({
      q: debouncedQuery,
      lat: userCoords?.lat,
      lng: userCoords?.lng,
    });
  }, [isOpen, debouncedQuery, userCoords, fetchOutlets]);

  const handleFindNearest = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      addToast({
        title: "Lokasi tidak didukung",
        description: "Browser ini tidak mendukung GPS. Pilih outlet manual di bawah.",
        variant: "info",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(coords);
        setLocating(false);
        addToast({
          title: "Outlet terdekat diurutkan",
          description: "Menampilkan cabang paling dekat dari lokasimu.",
          variant: "success",
        });
      },
      () => {
        setLocating(false);
        addToast({
          title: "Lokasi opsional dilewati",
          description: "Izin lokasi ditolak — kamu tetap bisa pilih outlet manual.",
          variant: "info",
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
    );
  };

  const handleChoose = (outlet: string) => {
    setOutletError(null);
    setSelectedOutlet(outlet);
    addToast({
      title: "Outlet diperbarui",
      description: outlet,
      variant: "success",
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customOutlet.trim();
    if (cleaned.length < 3) {
      setOutletError("Nama outlet minimal 3 karakter.");
      addToast({
        title: "Nama outlet terlalu pendek",
        description: "Masukkan minimal 3 karakter nama cabang/outlet.",
        variant: "error",
      });
      return;
    }
    handleChoose(cleaned);
    setCustomOutlet("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih outlet tujuan"
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%", opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.85 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative w-full sm:max-w-md max-h-[88dvh] flex flex-col rounded-t-[30px] sm:rounded-[28px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-10 h-1 rounded-full bg-ink/15" />

            <div className="px-phi-3 pt-phi-3 pb-phi-2 flex items-center justify-between border-b border-line">
              <div>
                <h2 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
                  Pilih Outlet
                </h2>
                <p className="text-[12px] text-ink-secondary">
                  Cari cabang atau temukan outlet terdekat (opsional)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-phi-3 overflow-y-auto space-y-phi-2 safe-bottom">
              {/* Optional Geolocation Nearest Outlet Button */}
              <button
                type="button"
                onClick={handleFindNearest}
                disabled={locating}
                className="w-full h-11 rounded-full bg-sage/14 border border-sage/35 hover:border-sage text-ink px-4 flex items-center justify-center gap-2 text-[12.5px] font-semibold transition-colors disabled:opacity-60"
              >
                {locating ? (
                  <Loader2 className="h-4 w-4 animate-spin text-sage" />
                ) : (
                  <LocateFixed className="h-4 w-4 text-sage" />
                )}
                <span>
                  {locating
                    ? "Mencari lokasimu..."
                    : userCoords
                      ? "Perbarui Lokasi Terdekat (Aktif)"
                      : "Cari Outlet Terdekat (Opsional)"}
                </span>
              </button>

              {/* Search Scraped Outlets */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-tertiary" />
                <Input
                  placeholder="Cari outlet (Big Mall, Fore, Kenangan, dll)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 pl-10"
                />
              </div>

              {/* Scraped + Geolocation Sorted Outlets */}
              {loadingOutlets ? (
                <div className="py-6 text-center text-[12.5px] text-ink-secondary">
                  Memuat daftar outlet...
                </div>
              ) : outlets.length > 0 ? (
                <div className="space-y-2">
                  {outlets.map((o) => {
                    const active = selectedOutlet === o.name;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => handleChoose(o.name)}
                        className={cn(
                          "w-full rounded-[16px] px-3.5 py-3 border flex items-start justify-between gap-2.5 text-left transition-colors",
                          active
                            ? "bg-sage text-canvas border-sage"
                            : "bg-canvas-subtle text-ink border-line hover:border-line-strong"
                        )}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <BrandLogo brand={o.brand} size="xs" />
                            {typeof o.distanceKm === "number" && (
                              <span
                                className={cn(
                                  "font-mono text-[10px] font-bold px-2 py-0.5 rounded-full",
                                  active
                                    ? "bg-canvas/20 text-canvas"
                                    : "bg-sage/15 text-sage"
                                )}
                              >
                                {formatDistance(o.distanceKm)}
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] font-bold leading-snug truncate">
                            {o.name}
                          </p>
                          <p
                            className={cn(
                              "text-[11px] leading-snug line-clamp-2",
                              active ? "text-canvas/80" : "text-ink-secondary"
                            )}
                          >
                            {o.address}
                          </p>
                        </div>
                        {active && (
                          <Check
                            className="h-4 w-4 text-canvas shrink-0 mt-1"
                            strokeWidth={2.5}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  {POPULAR_OUTLETS.map((outlet) => {
                    const active = selectedOutlet === outlet;
                    return (
                      <button
                        key={outlet}
                        type="button"
                        onClick={() => handleChoose(outlet)}
                        className={cn(
                          "w-full rounded-[16px] px-4 py-3 border flex items-center justify-between gap-3 text-left transition-colors",
                          active
                            ? "bg-sage text-canvas border-sage"
                            : "bg-canvas-subtle text-ink border-line hover:border-line-strong"
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <MapPin className="h-4 w-4 shrink-0" />
                          <span className="text-[13.5px] font-semibold truncate">
                            {outlet}
                          </span>
                        </span>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Custom Outlet Input */}
              <form
                onSubmit={handleCustomSubmit}
                className="pt-2 border-t border-line space-y-1.5"
              >
                <p className="text-[11.5px] font-semibold text-ink-secondary">
                  Atau ketik outlet manual
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ketik nama cabang lain..."
                    value={customOutlet}
                    error={outletError ?? undefined}
                    onChange={(e) => {
                      setCustomOutlet(e.target.value);
                      if (outletError) setOutletError(null);
                    }}
                    className="h-11"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-11 w-11 shrink-0"
                  >
                    <Plus className="h-4.5 w-4.5" />
                  </Button>
                </div>
                {outletError && (
                  <p className="text-[12px] text-danger pl-1">{outletError}</p>
                )}
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
