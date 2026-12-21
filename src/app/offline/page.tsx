"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw, ShoppingBag, Wifi, WifiOff } from "lucide-react";

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      window.setTimeout(() => {
        window.location.href = "/";
      }, 900);
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-12 bg-cream">
      <div className="w-full max-w-md rounded-[34px] bg-white border border-ink/[0.06] shadow-card p-8 text-center space-y-6">
        <div
          className={`mx-auto h-20 w-20 rounded-full flex items-center justify-center transition-colors ${
            isOnline
              ? "bg-success-soft text-success"
              : "bg-gold-soft text-[#7B590F]"
          }`}
        >
          {isOnline ? (
            <Wifi className="h-10 w-10" strokeWidth={1.8} />
          ) : (
            <WifiOff className="h-10 w-10" strokeWidth={1.8} />
          )}
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-[26px] font-bold text-ink leading-tight">
            {isOnline
              ? "Koneksi Kembali Terhubung!"
              : "Tidak Ada Koneksi Internet"}
          </h1>
          <p className="text-[13.5px] text-ink-secondary leading-relaxed">
            {isOnline
              ? "Mengalihkan kamu kembali ke halaman menu..."
              : "Periksa jaringan Wi-Fi atau data seluler kamu. Tenang, item keranjang yang sudah dipilih tetap tersimpan aman di perangkat."}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full h-12 rounded-full bg-espresso text-cream-50 text-[14px] font-semibold shadow-pill hover:bg-espresso-light transition-colors inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/cart"
            className="w-full h-11 rounded-full bg-cream-200 text-ink text-[13.5px] font-semibold hover:bg-cream-300 transition-colors inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="h-4 w-4 text-espresso" />
            <span>Cek Keranjang Tersimpan</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
