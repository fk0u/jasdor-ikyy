"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Megaphone,
  Save,
} from "lucide-react";
import type { BrandName, BrandNotice, NoticeVariant } from "@/types";
import { BRANDS, getBrandTheme } from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

interface BrandNoticesPanelProps {
  adminPassword: string;
  onStorageWarning?: (warning: string) => void;
  onCountChange?: (activeCount: number) => void;
}

const VARIANT_OPTIONS: {
  value: NoticeVariant;
  label: string;
  icon: typeof Info;
  activeClass: string;
}[] = [
  {
    value: "info",
    label: "Info",
    icon: Info,
    activeClass: "bg-[#2563EB] text-white border-[#2563EB]",
  },
  {
    value: "success",
    label: "Normal / Sukses",
    icon: CheckCircle2,
    activeClass: "bg-[#16A34A] text-white border-[#16A34A]",
  },
  {
    value: "warning",
    label: "Peringatan",
    icon: AlertTriangle,
    activeClass: "bg-[#D97706] text-white border-[#D97706]",
  },
];

export function BrandNoticesPanel({
  adminPassword,
  onStorageWarning,
  onCountChange,
}: BrandNoticesPanelProps) {
  const [notices, setNotices] = useState<BrandNotice[]>(() =>
    BRANDS.map((b) => ({
      brand: b.name,
      title: "",
      message: "",
      variant: "info" as NoticeVariant,
      isActive: false,
    }))
  );
  const [loading, setLoading] = useState(true);
  const [savingBrand, setSavingBrand] = useState<BrandName | null>(null);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    fetch("/api/notices", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setNotices(data as BrandNotice[]);
          onCountChange?.(
            (data as BrandNotice[]).filter((n) => n.isActive).length
          );
        }
      })
      .catch(() => {
        addToast({
          title: "Gagal memuat pemberitahuan",
          variant: "error",
        });
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateField = <K extends keyof BrandNotice>(
    brand: BrandName,
    key: K,
    value: BrandNotice[K]
  ) => {
    setNotices((prev) =>
      prev.map((n) => (n.brand === brand ? { ...n, [key]: value } : n))
    );
  };

  const handleSave = async (notice: BrandNotice) => {
    setSavingBrand(notice.brand);
    try {
      const res = await fetch("/api/notices", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          brand: notice.brand,
          title: notice.title,
          message: notice.message,
          variant: notice.variant,
          isActive: notice.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast({
          title: "Gagal menyimpan pemberitahuan",
          description: data.error,
          variant: "error",
        });
        return;
      }

      if (Array.isArray(data.notices)) {
        setNotices(data.notices as BrandNotice[]);
        onCountChange?.(
          (data.notices as BrandNotice[]).filter((n) => n.isActive).length
        );
      }
      if (data.warning) onStorageWarning?.(data.warning);

      addToast({
        title: `Pemberitahuan ${notice.brand} disimpan`,
        description: notice.isActive
          ? "Tampil aktif untuk pelanggan."
          : "Disembunyikan dari halaman pelanggan.",
        variant: "success",
      });
    } catch {
      addToast({
        title: "Terjadi kesalahan jaringan",
        variant: "error",
      });
    } finally {
      setSavingBrand(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[24px] bg-white border border-ink/[0.06] p-10 text-center text-sm text-ink-secondary shadow-soft">
        Memuat pengaturan pemberitahuan brand...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[22px] bg-espresso text-cream-50 p-5 flex items-start gap-3.5 shadow-pill">
        <span className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
          <Megaphone className="h-5 w-5 text-gold-light" />
        </span>
        <div>
          <h2 className="font-serif text-[20px] font-bold leading-tight">
            Pemberitahuan Per Brand
          </h2>
          <p className="text-[12.5px] text-white/75 mt-1 leading-relaxed">
            Pemberitahuan yang aktif otomatis muncul di tab brand halaman utama,
            detail produk, dan halaman keranjang khusus untuk brand terkait.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {notices.map((notice) => {
          const theme = getBrandTheme(notice.brand);
          const isSaving = savingBrand === notice.brand;

          return (
            <article
              key={notice.brand}
              className="rounded-[26px] bg-white border border-ink/[0.07] p-5 shadow-card flex flex-col gap-4"
            >
              {/* Card Header + Active Toggle */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-ink/[0.06]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    style={{
                      backgroundColor: theme.tintBg,
                      color: theme.accentHex,
                    }}
                    className="h-9 w-9 rounded-full font-bold text-[12px] flex items-center justify-center shrink-0"
                  >
                    {notice.brand.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-[19px] font-bold text-ink leading-none truncate">
                      {notice.brand}
                    </h3>
                    <p className="text-[11px] text-ink-tertiary mt-1">
                      {notice.isActive
                        ? "Sedang tampil ke pelanggan"
                        : "Tidak ada pemberitahuan"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notice.isActive}
                  onClick={() =>
                    updateField(notice.brand, "isActive", !notice.isActive)
                  }
                  className={cn(
                    "h-8 px-3.5 rounded-full text-[11.5px] font-bold border transition-all shrink-0",
                    notice.isActive
                      ? "bg-success-soft text-success border-success/30"
                      : "bg-cream-200 text-ink-secondary border-transparent"
                  )}
                >
                  {notice.isActive ? "Aktif" : "Nonaktif"}
                </button>
              </div>

              {/* Variant Picker */}
              <div className="space-y-1.5">
                <p className="text-[12px] font-semibold text-ink">
                  Gaya Pemberitahuan
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {VARIANT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = notice.variant === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField(notice.brand, "variant", opt.value)
                        }
                        className={cn(
                          "h-10 rounded-full border px-2 text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap",
                          active
                            ? opt.activeClass
                            : "bg-cream-100 border-transparent text-ink-secondary hover:text-ink"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title & Message */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-ink">
                  Judul Info
                </label>
                <Input
                  value={notice.title}
                  onChange={(e) =>
                    updateField(notice.brand, "title", e.target.value)
                  }
                  placeholder={`Contoh: Info Order ${notice.brand}`}
                  className="h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-ink">
                  Isi Pesan
                </label>
                <Textarea
                  value={notice.message}
                  onChange={(e) =>
                    updateField(notice.brand, "message", e.target.value)
                  }
                  placeholder="Tulis info kenaikan harga, min order, atau info normal..."
                  className="min-h-[84px]"
                />
              </div>

              {/* Live Preview */}
              {notice.isActive &&
                (notice.title.trim() || notice.message.trim()) && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-ink-tertiary uppercase tracking-wider">
                      Pratinjau Customer
                    </p>
                    <BrandNoticeBanner notice={notice} compact />
                  </div>
                )}

              {/* Save */}
              <div className="mt-auto pt-2 flex justify-end">
                <Button
                  size="sm"
                  isLoading={isSaving}
                  onClick={() => handleSave(notice)}
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Simpan {notice.brand}</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
