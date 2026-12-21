"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

export function NetworkStatusMonitor() {
  const [isOffline, setIsOffline] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!window.navigator.onLine);

    const handleOffline = () => {
      setIsOffline(true);
      addToast({
        title: "Koneksi internet terputus",
        description: "Mode offline aktif. Keranjang & favoritmu tetap aman.",
        variant: "error",
      });
    };

    const handleOnline = () => {
      setIsOffline(false);
      addToast({
        title: "Kembali online",
        description: "Koneksi pulih. Semua fitur kembali normal.",
        variant: "success",
      });
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [addToast]);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          role="alert"
          aria-live="assertive"
          initial={{ y: -56, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -56, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="fixed top-0 inset-x-0 z-[130] bg-danger text-white shadow-float safe-top"
        >
          <div className="mx-auto max-w-6xl px-4 py-2 flex items-center justify-center gap-2 text-[12px] font-semibold">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span className="truncate">
              Tidak ada koneksi internet — menampilkan data tersimpan
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
