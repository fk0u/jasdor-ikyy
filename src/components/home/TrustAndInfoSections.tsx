"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  Coffee,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  APP_NAME,
  BAG_FEE,
  DELIVERY_FEE,
  SERVICE_FEE,
  WHATSAPP_NUMBER,
} from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    icon: Coffee,
    title: "Pilih & Kustomisasi Menu",
    desc: "Atur ukuran cup, hot/ice, level es, dan level gula langsung di aplikasi.",
  },
  {
    step: "02",
    icon: MessageCircle,
    title: "Konfirmasi via WhatsApp Resmi",
    desc: "Kirim ringkasan rapi ke nomor resmi Kak Ikyy. Stok & total dicek dulu sebelum bayar.",
  },
  {
    step: "03",
    icon: ReceiptText,
    title: "Dibelikan + Struk Asli Outlet",
    desc: "Foto struk kasir asli dikirim sebagai bukti harga transparan. Siap diambil atau diantar.",
  },
];

const TESTIMONIALS = [
  {
    initials: "RA",
    name: "Rizky Aditya",
    outlet: "Big Mall Samarinda",
    order: "2x Bumi Latte (Large)",
    quote:
      "Paling suka karena selalu dikasih foto struk asli outletnya. Rapi, fast respon, dan beneran cuma tambah jasa seribu.",
    date: "Pelanggan tetap",
  },
  {
    initials: "NS",
    name: "Nabila Safitri",
    outlet: "Plaza Mulia",
    order: "Kenangan Mantan & Croissant",
    quote:
      "Nolong banget pas jam sibuk kantor. Format pesan WA-nya langsung jelas jadi nggak pernah salah level gula atau es.",
    date: "Order 6x bulan ini",
  },
  {
    initials: "DF",
    name: "Dimas Fajar",
    outlet: "LEM Samarinda",
    order: "Manuka Oat Latte (Ice)",
    quote:
      "Konfirmasi stok dulu sebelum transfer, jadi aman banget. Estimasi waktu juga sesuai info dari awal.",
    date: "Terverifikasi",
  },
];

const FAQS = [
  {
    q: "Apakah pembayaran dilakukan sebelum atau sesudah konfirmasi?",
    a: "Selalu setelah Kak Ikyy mengonfirmasi ketersediaan menu dan total akhir melalui WhatsApp resmi. Tidak ada transfer sebelum pesanan dipastikan tersedia di outlet.",
  },
  {
    q: "Apakah harga menu sesuai outlet asli?",
    a: `Ya. Harga di katalog mengikuti promo/menu outlet yang tersedia, dan kami selalu menyertakan foto struk asli kasir. Biaya jasa jelas hanya ${formatRupiah(SERVICE_FEE)} per order (delivery opsional +${formatRupiah(DELIVERY_FEE)}, tas +${formatRupiah(BAG_FEE)}).`,
  },
  {
    q: "Bagaimana jika menu yang dipesan habis di outlet?",
    a: "Tim kami langsung mengabarkan via WhatsApp untuk menawarkan opsi pengganti menu lain atau membatalkan/refund 100% sesuai pilihanmu.",
  },
  {
    q: "Berapa lama estimasi pesanan selesai?",
    a: "Rata-rata 15–30 menit sejak pembayaran/order dikonfirmasi, tergantung antrean di cabang outlet yang dipilih.",
  },
  {
    q: "Bagaimana cara memastikan nomor WhatsApp ini resmi?",
    a: "Hanya lakukan komunikasi & pembayaran dengan nomor resmi IKYY JASDOR (+62 856-5484-8429). Abaikan jika ada pihak lain yang menghubungi dari nomor berbeda.",
  },
];

export function TrustAndInfoSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const displayPhone = "+62 856-5484-8429";

  return (
    <div className="space-y-8 pt-4">
      {/* 1. How It Works */}
      <section className="space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-roast">
            Proses Jelas & Transparan
          </p>
          <h2 className="mt-0.5 font-serif text-[24px] sm:text-[28px] font-bold text-ink leading-tight">
            Cara Kerja <span className="italic text-espresso">{APP_NAME}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="rounded-[24px] bg-white border border-ink/[0.06] p-5 shadow-soft flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="h-10 w-10 rounded-full bg-espresso text-gold-light flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                  </span>
                  <span className="font-serif text-[24px] font-bold text-cream-400 leading-none">
                    {s.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-ink leading-snug">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-ink-secondary leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Verified Customer Testimonials */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-roast">
              Ulasan Pelanggan
            </p>
            <h2 className="mt-0.5 font-serif text-[24px] sm:text-[28px] font-bold text-ink leading-tight">
              Dipercaya Pecinta Kopi
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-3 py-1 text-[12px] font-bold text-[#7B590F] shrink-0">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
            4.9 / 5.0
          </span>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-3.5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-1">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="shrink-0 w-[280px] md:w-auto rounded-[24px] bg-white border border-ink/[0.06] p-5 shadow-soft flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-gold text-gold"
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-success bg-success-soft px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3 w-3" />
                    {t.date}
                  </span>
                </div>

                <p className="text-[13px] text-ink leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-ink/[0.06] flex items-center gap-3">
                <span className="h-9 w-9 rounded-full bg-espresso text-gold-light text-[12px] font-bold flex items-center justify-center shrink-0">
                  {t.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-ink truncate">
                    {t.name}
                  </p>
                  <p className="text-[11px] text-ink-tertiary truncate">
                    {t.outlet} · {t.order}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. FAQ Accordion */}
      <section className="rounded-[28px] bg-white border border-ink/[0.06] p-5 sm:p-6 shadow-card space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-roast">
            Tanya Jawab
          </p>
          <h2 className="mt-0.5 font-serif text-[22px] sm:text-[26px] font-bold text-ink leading-tight">
            Pertanyaan yang Sering Ditanyakan
          </h2>
        </div>

        <div className="divide-y divide-ink/[0.06]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 text-left py-1"
                >
                  <span className="text-[13.5px] sm:text-[14px] font-bold text-ink leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4.5 w-4.5 text-ink-secondary shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180 text-espresso"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2 pb-1 text-[13px] text-ink-secondary leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Official Business Footer Card */}
      <footer className="rounded-[28px] bg-obsidian text-cream-50 p-6 shadow-dock space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="h-9 w-9 rounded-full bg-gold text-obsidian flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <p className="font-serif text-[20px] font-bold leading-none">
                  {APP_NAME}
                </p>
                <p className="text-[11px] text-gold-light font-semibold tracking-wide mt-0.5">
                  Layanan Jasa Order Resmi · Samarinda
                </p>
              </div>
            </div>
            <p className="text-[12.5px] text-white/65 max-w-md leading-relaxed pt-1">
              Semua pesanan diproses transparan dengan bukti struk asli outlet.
              Pastikan kamu hanya menghubungi nomor WhatsApp resmi kami di bawah.
            </p>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full bg-gold text-obsidian text-[13.5px] font-bold hover:bg-gold-light transition-colors shrink-0"
          >
            <MessageCircle className="h-4.5 w-4.5" strokeWidth={2.2} />
            <span>{displayPhone}</span>
          </a>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11.5px] text-white/50">
          <p>Jam Operasional: Setiap Hari, 09.00 – 21.00 WITA</p>
          <p>© {new Date().getFullYear()} {APP_NAME}. Transparan & Terpercaya.</p>
        </div>
      </footer>
    </div>
  );
}
