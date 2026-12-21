"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, MessageCircle, RotateCcw } from "lucide-react";
import { APP_NAME, WHATSAPP_NUMBER } from "@/lib/constants";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error Boundary]", error);
  }, [error]);

  const reportText = encodeURIComponent(
    `Halo Kak Ikyy, saya menemukan kendala di website ${APP_NAME}${error.digest ? ` (Ref: ${error.digest})` : ""}.`
  );

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-12 bg-cream">
      <div className="w-full max-w-md rounded-[34px] bg-white border border-ink/[0.06] shadow-card p-8 text-center space-y-6">
        <div className="mx-auto h-20 w-20 rounded-full bg-danger-soft text-danger flex items-center justify-center">
          <AlertTriangle className="h-10 w-10" strokeWidth={1.8} />
        </div>

        <div className="space-y-2">
          <p className="font-serif text-[46px] font-bold leading-none text-danger">
            500
          </p>
          <h1 className="font-serif text-[25px] font-bold text-ink leading-tight">
            Terjadi Kendala Sementara
          </h1>
          <p className="text-[13.5px] text-ink-secondary leading-relaxed">
            Maaf, sistem mengalami gangguan saat memuat halaman ini. Tenang,
            keranjang belanja yang sudah tersimpan tetap aman di perangkatmu.
          </p>
          {error.digest && (
            <p className="inline-block rounded-full bg-cream-200 px-3 py-1 text-[11px] font-mono text-ink-secondary mt-1">
              Kode Ref: {error.digest}
            </p>
          )}
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full h-12 rounded-full bg-espresso text-cream-50 text-[14px] font-semibold shadow-pill hover:bg-espresso-light transition-colors inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Coba Muat Ulang</span>
          </button>

          <Link
            href="/"
            className="w-full h-11 rounded-full bg-cream-200 text-ink text-[13.5px] font-semibold hover:bg-cream-300 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Home className="h-4 w-4 text-espresso" />
            <span>Kembali ke Beranda</span>
          </Link>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${reportText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-10 rounded-full text-ink-secondary hover:text-espresso text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Laporkan ke WhatsApp Resmi</span>
          </a>
        </div>
      </div>
    </div>
  );
}
