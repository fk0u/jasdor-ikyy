import Link from "next/link";
import { ArrowLeft, Coffee, Compass, ShoppingBag } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function NotFoundPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-12 bg-cream">
      <div className="w-full max-w-md rounded-[34px] bg-white border border-ink/[0.06] shadow-card p-8 text-center space-y-6">
        <div className="relative mx-auto h-24 w-24 rounded-full bg-cream-200 flex items-center justify-center">
          <Coffee className="h-11 w-11 text-espresso" strokeWidth={1.6} />
          <span className="absolute -bottom-1 -right-1 h-9 w-9 rounded-full bg-obsidian text-gold-light flex items-center justify-center border-[3px] border-white">
            <Compass className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="space-y-2">
          <p className="font-serif text-[52px] font-bold leading-none text-roast">
            404
          </p>
          <h1 className="font-serif text-[26px] font-bold text-ink leading-tight">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-[13.5px] text-ink-secondary leading-relaxed">
            Sepertinya tautan yang kamu buka sudah dipindahkan atau salah ketik.
            Yuk kembali ke menu kopi favoritmu di {APP_NAME}.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <Link
            href="/"
            className="w-full h-12 rounded-full bg-espresso text-cream-50 text-[14px] font-semibold shadow-pill hover:bg-espresso-light transition-colors inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Menu Utama</span>
          </Link>

          <Link
            href="/cart"
            className="w-full h-11 rounded-full bg-cream-200 text-ink text-[13.5px] font-semibold hover:bg-cream-300 transition-colors inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="h-4 w-4 text-espresso" />
            <span>Buka Keranjang Pesanan</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
