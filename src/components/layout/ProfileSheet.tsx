"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Coffee,
  Download,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export function ProfileSheet() {
  const isOpen = useUIStore((s) => s.isProfileSheetOpen);
  const setOpen = useUIStore((s) => s.setProfileSheetOpen);
  const preferredBrand = useUIStore((s) => s.preferredBrand);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const reopenOnboarding = useUIStore((s) => s.reopenOnboarding);
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);
  const lastName = useCartStore((s) => s.lastName);
  const { isInstallable, promptInstall } = usePWAInstall();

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
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%", opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.8 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative w-full sm:max-w-md rounded-t-[32px] sm:rounded-[28px] bg-cream-50 shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-11 h-1 rounded-full bg-ink/15" />

            {/* Dark Editorial Header Card */}
            <div className="m-4 rounded-[24px] bg-obsidian text-cream-50 p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-12 w-12 rounded-full bg-gold text-obsidian flex items-center justify-center shrink-0">
                  <Coffee className="h-6 w-6" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-[20px] font-semibold leading-tight truncate">
                    {lastName || APP_NAME}
                  </p>
                  <p className="text-[12px] text-white/60 truncate">
                    {APP_TAGLINE}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 pb-6 space-y-2.5 safe-bottom">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setOutletSheetOpen(true);
                }}
                className="w-full rounded-[18px] bg-white border border-ink/[0.07] p-4 flex items-center justify-between gap-3 hover:border-espresso/30 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-full bg-roast-soft text-roast flex items-center justify-center shrink-0">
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
                className="w-full rounded-[18px] bg-white border border-ink/[0.07] p-4 flex items-center justify-between gap-3 hover:border-espresso/30 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-full bg-espresso-soft text-espresso flex items-center justify-center shrink-0">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  <div className="text-left min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Ubah Brand Favorit
                    </p>
                    <p className="text-[12px] text-ink-secondary truncate">
                      Saat ini: {preferredBrand === "All" ? "Semua Brand" : preferredBrand}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary shrink-0" />
              </button>

              {isInstallable && (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="w-full rounded-[18px] bg-gold-soft border border-gold/30 p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full bg-gold text-obsidian flex items-center justify-center shrink-0">
                      <Download className="h-4 w-4" />
                    </span>
                    <div className="text-left">
                      <p className="text-[13.5px] font-semibold text-obsidian">
                        Install IKYY JASDOR App
                      </p>
                      <p className="text-[12px] text-[#7B590F]">
                        Akses cepat dari home screen
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#7B590F]" />
                </button>
              )}

              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="w-full rounded-[18px] bg-white border border-ink/[0.07] p-4 flex items-center justify-between gap-3 hover:border-espresso/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-cream-200 text-ink flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="text-left">
                    <p className="text-[13.5px] font-semibold text-ink">
                      Admin Dashboard
                    </p>
                    <p className="text-[12px] text-ink-secondary">
                      Kelola katalog, harga promo & JSON
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-tertiary" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
