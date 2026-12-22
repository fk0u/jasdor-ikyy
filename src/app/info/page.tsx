import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { TrustAndInfoSections } from "@/components/home/TrustAndInfoSections";
import { CartCheckoutModal } from "@/components/cart/CartCheckoutModal";
import { OutletSheet } from "@/components/layout/OutletSheet";
import { ProfileSheet } from "@/components/layout/ProfileSheet";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Panduan & FAQ — ${APP_NAME}`,
  description: `Cara kerja, ulasan pelanggan, dan pertanyaan seputar layanan ${APP_NAME}.`,
};

export default function InfoPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StickyHeader />

      <main className="flex-1 mx-auto w-full max-w-5xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-40 space-y-phi-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line hover:border-sage/45 px-3.5 py-1.5 text-[12.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
        </div>

        <TrustAndInfoSections />
      </main>

      <CartCheckoutModal />
      <OutletSheet />
      <ProfileSheet />
    </div>
  );
}
