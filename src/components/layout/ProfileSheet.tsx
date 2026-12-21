"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Coffee,
  Download,
  HelpCircle,
  MapPin,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { useThemeMode } from "@/components/layout/ThemeToggle";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ProfileSheet() {
  const isOpen = useUIStore((s) => s.isProfileSheetOpen);
  const setOpen = useUIStore((s) => s.setProfileSheetOpen);
  const preferredBrand = useUIStore((s) => s.preferredBrand);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const reopenOnboarding = useUIStore((s) => s.reopenOnboarding);
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);
  const lastName = useCartStore((s) => s.lastName);
  const { isInstallable, promptInstall } = usePWAInstall();
  const { theme, setTheme } = useThemeMode();

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pengaturan & Akun"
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
            className="relative w-full sm:max-w-md rounded-t-[30px] sm:rounded-[28px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-10 h-1 rounded-full bg-ink/15" />

            {/* Profile Header — Golden Ratio Margin */}
            <div className="m-phi-3 rounded-[21px] bg-canvas-subtle border border-line p-phi-2 flex items-center justify-between gap-phi-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 rounded-full bg-sage text-canvas flex items-center justify-center shrink-0">
                  <Coffee className="h-5 w-5" strokeWidth={2.1} />
                </div>
                <div className="min-w-0">
                  <p className="text-[17px] font-bold tracking-[-0.02em] text-ink leading-tight truncate">
                    {lastName || APP_NAME}
                  </p>
                  <p className="font-mono text-[11px] text-ink-secondary truncate mt-0.5">
                    {APP_TAGLINE}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="h-9 w-9 rounded-full bg-canvas-elevated border border-line hover:border-line-strong flex items-center justify-center text-ink-secondary hover:text-ink shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-phi-3 pb-phi-3 space-y-phi-2 safe-bottom">
              {/* Appearance Switcher (Light / Dark) */}
              <div className="rounded-[16px] bg-canvas-subtle border border-line p-2 flex items-center justify-between gap-2">
                <span className="pl-2 text-[12.5px] font-semibold text-ink">
                  Tampilan
                </span>
                <div className="inline-flex items-center gap-1 rounded-full bg-canvas-elevated border border-line p-1">
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors",
                      theme === "light"
                        ? "bg-sage text-cream-50"
                        : "text-ink-secondary hover:text-ink"
                    )}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors",
                      theme === "dark"
                        ? "bg-sage text-cream-50"
                        : "text-ink-secondary hover:text-ink"
                    )}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setOutletSheetOpen(true);
                }}
                className="w-full rounded-[16px] bg-canvas-subtle border border-line p-3.5 flex items-center justify-between gap-3 hover:border-sage/35 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-full bg-sage/12 text-sage flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="text-left min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Outlet Tujuan
                    </p>
                    <p className="text-[12px] text-ink-secondary truncate">
                      {selectedOutlet}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
              </button>

              <button
                type="button"
                onClick={reopenOnboarding}
                className="w-full rounded-[16px] bg-canvas-subtle border border-line p-3.5 flex items-center justify-between gap-3 hover:border-sage/35 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-full bg-roast/15 text-roast flex items-center justify-center shrink-0">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  <div className="text-left min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Ubah Brand Favorit
                    </p>
                    <p className="text-[12px] text-ink-secondary truncate">
                      Saat ini:{" "}
                      {preferredBrand === "All" ? "Semua Brand" : preferredBrand}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
              </button>

              {isInstallable && (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="w-full rounded-[16px] bg-sage/12 border border-sage/30 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full bg-sage text-canvas flex items-center justify-center shrink-0">
                      <Download className="h-4 w-4" />
                    </span>
                    <div className="text-left">
                      <p className="text-[13.5px] font-semibold text-ink">
                        Install IKYY JASDOR App
                      </p>
                      <p className="text-[12px] text-sage">
                        Akses cepat dari home screen
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-sage" />
                </button>
              )}

              <Link
                href="/info"
                onClick={() => setOpen(false)}
                className="w-full rounded-[16px] bg-canvas-subtle border border-line p-3.5 flex items-center justify-between gap-3 hover:border-sage/35 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-canvas-elevated border border-line text-sage flex items-center justify-center shrink-0">
                    <HelpCircle className="h-4 w-4" />
                  </span>
                  <div className="text-left">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Cara Kerja &amp; FAQ
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      Panduan order, ulasan &amp; kontak resmi
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
              </Link>

              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="w-full rounded-[16px] bg-canvas-subtle border border-line p-3.5 flex items-center justify-between gap-3 hover:border-sage/35 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-canvas-elevated border border-line text-ink-secondary flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="text-left">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Admin Dashboard
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      Kelola katalog, harga promo &amp; JSON
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
