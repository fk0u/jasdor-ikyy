"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, LocateFixed, MapPin, Plus } from "lucide-react";
import type { BrandName, OutletItem } from "@/types";
import { POPULAR_OUTLETS } from "@/lib/constants";
import { formatDistance } from "@/lib/scraper";
import { useDebounce } from "@/hooks/useDebounce";
import { useUIStore } from "@/store/useUIStore";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

interface OutletWithDistance extends OutletItem {
  distanceKm?: number | null;
}

interface OutletPickerFieldProps {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
  brandsInCart?: BrandName[];
  error?: string;
}

/**
 * Searchable, Samarinda-first outlet selector with:
 * - Scraped official outlets (Kopi Kenangan, Fore, + curated fallback)
 * - Samarinda outlets prioritized at the top
 * - Live search across all scraped outlets
 * - Custom free-text fallback if outlet is not listed
 * - Optional 1-tap GPS nearest-outlet finder
 */
export function OutletPickerField({
  inputId,
  value,
  onChange,
  brandsInCart = [],
  error,
}: OutletPickerFieldProps) {
  const addToast = useUIStore((s) => s.addToast);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [outlets, setOutlets] = useState<OutletWithDistance[]>([]);
  const [samarindaQuick, setSamarindaQuick] = useState<OutletWithDistance[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const debouncedQuery = useDebounce(value, 180);
  // If cart contains a single brand (e.g. only Fore or only Kopi Kenangan), scope to that brand
  const scopedBrand =
    brandsInCart.length === 1 ? brandsInCart[0] : undefined;

  // Initial load: Samarinda outlets prioritized for quick chips & default dropdown
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ limit: "24" });
    if (scopedBrand) params.set("brand", scopedBrand);

    fetch(`/api/outlets?${params.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { outlets?: OutletWithDistance[] } | null) => {
        if (!active || !Array.isArray(json?.outlets)) return;
        setSamarindaQuick(json.outlets);
        setOutlets(json.outlets);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [scopedBrand]);

  // Search when dropdown is open and user types
  useEffect(() => {
    if (!isOpen) return;
    const q = debouncedQuery.trim();
    // If query exactly matches a quick outlet or is empty, show Samarinda-first list
    if (!q || samarindaQuick.some((o) => o.name === q)) {
      setOutlets(samarindaQuick);
      return;
    }

    let active = true;
    setLoading(true);
    const params = new URLSearchParams({ q, limit: "20" });
    if (scopedBrand) params.set("brand", scopedBrand);

    fetch(`/api/outlets?${params.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { outlets?: OutletWithDistance[] } | null) => {
        if (!active) return;
        setOutlets(Array.isArray(json?.outlets) ? json.outlets : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, debouncedQuery, scopedBrand, samarindaQuick]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [isOpen]);

  const handleFindNearest = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      addToast({
        title: "GPS tidak tersedia",
        description: "Pilih dari daftar Samarinda atau ketik manual.",
        variant: "info",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const params = new URLSearchParams({
            lat: String(pos.coords.latitude),
            lng: String(pos.coords.longitude),
            limit: "10",
          });
          if (scopedBrand) params.set("brand", scopedBrand);

          const res = await fetch(`/api/outlets?${params.toString()}`, {
            cache: "no-store",
          });
          const json = (await res.json()) as {
            outlets?: OutletWithDistance[];
          };
          const list = Array.isArray(json.outlets) ? json.outlets : [];
          if (list.length > 0) {
            setOutlets(list);
            const nearest = list[0];
            onChange(nearest.name);
            addToast({
              title: "Outlet terdekat dipilih",
              description:
                typeof nearest.distanceKm === "number"
                  ? `${nearest.name} (${formatDistance(nearest.distanceKm)})`
                  : nearest.name,
              variant: "success",
            });
          } else {
            addToast({
              title: "Outlet terdekat tidak ditemukan",
              description: "Pilih outlet Samarinda atau ketik manual.",
              variant: "info",
            });
          }
        } catch {
          addToast({
            title: "Gagal memuat outlet terdekat",
            variant: "error",
          });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        addToast({
          title: "Lokasi opsional dilewati",
          description: "Pilih outlet dari daftar atau ketik manual.",
          variant: "info",
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
    );
  };

  const quickChips =
    samarindaQuick.length > 0
      ? samarindaQuick.slice(0, 4).map((o) => o.name)
      : POPULAR_OUTLETS.slice(0, 4);

  const trimmed = value.trim();
  const hasExactMatch = outlets.some(
    (o) => o.name.toLowerCase() === trimmed.toLowerCase()
  );

  return (
    <div ref={containerRef} className="space-y-1.5 relative">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-[12.5px] font-semibold text-ink"
        >
          Outlet / Cabang Tujuan <span className="text-danger">*</span>
        </label>
        <button
          type="button"
          onClick={handleFindNearest}
          disabled={locating}
          className="inline-flex items-center gap-1 rounded-full bg-sage/12 border border-sage/30 px-2.5 py-0.5 text-[11px] font-semibold text-sage hover:border-sage transition-colors disabled:opacity-60"
        >
          {locating ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <LocateFixed className="h-3 w-3" />
          )}
          <span>{locating ? "Mencari..." : "Terdekat (GPS)"}</span>
        </button>
      </div>

      {/* Searchable & Custom-Ready Input */}
      <div className="relative">
        <Input
          id={inputId}
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          placeholder={
            scopedBrand
              ? `Pilih / cari outlet ${scopedBrand} (Samarinda)...`
              : "Pilih / cari outlet Samarinda atau ketik custom..."
          }
          autoComplete="off"
          className="h-11 pr-9"
          error={error}
        />
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          aria-label="Tampilkan daftar outlet"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full flex items-center justify-center text-ink-tertiary hover:text-ink"
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-150",
              isOpen && "rotate-180"
            )}
          />
        </button>

        {/* Searchable Dropdown List (Samarinda prioritized) */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-[240px] overflow-y-auto rounded-[16px] bg-canvas-elevated border border-line-strong shadow-float p-1.5 space-y-1">
            {loading ? (
              <div className="py-4 text-center text-[12px] text-ink-secondary inline-flex items-center justify-center gap-2 w-full">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-sage" />
                <span>Mencari outlet...</span>
              </div>
            ) : (
              <>
                {outlets.map((o) => {
                  const isSmr = /samarinda/i.test(
                    `${o.city} ${o.name} ${o.address}`
                  );
                  const isSelected = value === o.name;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        onChange(o.name);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "w-full rounded-[12px] px-3 py-2 text-left flex items-start justify-between gap-2 transition-colors",
                        isSelected
                          ? "bg-sage text-canvas"
                          : "hover:bg-canvas-subtle text-ink"
                      )}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <BrandLogo brand={o.brand} size="xs" />
                          {isSmr && (
                            <span
                              className={cn(
                                "font-mono text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full",
                                isSelected
                                  ? "bg-canvas/20 text-canvas"
                                  : "bg-sage/12 text-sage"
                              )}
                            >
                              Samarinda
                            </span>
                          )}
                          {typeof o.distanceKm === "number" && (
                            <span
                              className={cn(
                                "font-mono text-[9.5px] font-bold",
                                isSelected ? "text-canvas" : "text-roast"
                              )}
                            >
                              {formatDistance(o.distanceKm)}
                            </span>
                          )}
                        </div>
                        <p className="text-[12.5px] font-semibold leading-snug truncate">
                          {o.name}
                        </p>
                        <p
                          className={cn(
                            "text-[10.5px] truncate",
                            isSelected ? "text-canvas/80" : "text-ink-tertiary"
                          )}
                        >
                          {o.address}
                        </p>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 mt-1" strokeWidth={2.6} />
                      )}
                    </button>
                  );
                })}

                {outlets.length === 0 && (
                  <p className="px-3 py-2 text-[11.5px] text-ink-secondary">
                    Outlet tidak ditemukan di daftar resmi.
                  </p>
                )}

                {/* Custom Outlet Option when user types something not in the list */}
                {trimmed.length >= 3 && !hasExactMatch && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(trimmed);
                      setIsOpen(false);
                    }}
                    className="w-full rounded-[12px] px-3 py-2.5 text-left bg-canvas-subtle hover:bg-sage/15 border border-dashed border-line-strong flex items-center gap-2 text-[12px] font-semibold text-ink transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-sage shrink-0" />
                    <span className="truncate">
                      Gunakan outlet custom: &ldquo;{trimmed}&rdquo;
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Samarinda Quick-Select Chips */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {quickChips.map((outlet) => {
          const active = value === outlet;
          return (
            <button
              key={outlet}
              type="button"
              onClick={() => {
                onChange(outlet);
                setIsOpen(false);
              }}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors inline-flex items-center gap-1 max-w-full",
                active
                  ? "bg-sage border-sage text-canvas font-semibold"
                  : "bg-canvas-elevated border-line text-ink-secondary hover:text-ink"
              )}
            >
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate max-w-[180px]">{outlet}</span>
            </button>
          );
        })}
      </div>

      {error && <p className="text-[11.5px] text-danger">{error}</p>}
    </div>
  );
}
