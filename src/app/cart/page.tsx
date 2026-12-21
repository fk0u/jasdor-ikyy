"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { BAG_FEE, DELIVERY_FEE, POPULAR_OUTLETS } from "@/lib/constants";
import { calcOrderPricing, formatRupiah } from "@/lib/format";
import {
  checkoutSchema,
  type CheckoutSchemaInput,
  type CheckoutSchemaOutput,
} from "@/lib/validation";
import { buildWhatsAppUrl, generateWhatsAppMessage } from "@/lib/whatsapp";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CheckoutSummary } from "@/components/cart/CheckoutSummary";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { SwipeActionButton } from "@/components/ui/SwipeActionButton";
import type { BrandNotice } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const mounted = useMounted();
  const formRef = useRef<HTMLFormElement>(null);
  const items = useCartStore((s) => s.items);
  const lastName = useCartStore((s) => s.lastName);
  const lastOutlet = useCartStore((s) => s.lastOutlet);
  const lastWhatsapp = useCartStore((s) => s.lastWhatsapp);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const setLastCustomer = useCartStore((s) => s.setLastCustomer);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const addToast = useUIStore((s) => s.addToast);

  const [showPreview, setShowPreview] = useState(false);
  const [notices, setNotices] = useState<BrandNotice[]>([]);

  useEffect(() => {
    fetch("/api/notices", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) setNotices(data as BrandNotice[]);
      })
      .catch(() => {
        // ignore offline errors
      });
  }, []);

  const cartBrandNotices = useMemo(() => {
    const brandsInCart = new Set(items.map((i) => i.brand));
    return notices.filter(
      (n) =>
        n.isActive &&
        brandsInCart.has(n.brand) &&
        (n.title.trim() || n.message.trim())
    );
  }, [items, notices]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutSchemaInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      whatsapp: "",
      outlet: "",
      notes: "",
      isDelivery: false,
      includeBag: false,
    },
  });

  useEffect(() => {
    if (!mounted) return;
    reset({
      customerName: lastName || "",
      whatsapp: lastWhatsapp || "",
      outlet: lastOutlet || selectedOutlet || "Big Mall Samarinda",
      notes: "",
      isDelivery: false,
      includeBag: false,
    });
  }, [mounted, lastName, lastOutlet, lastWhatsapp, selectedOutlet, reset]);

  const isDelivery = watch("isDelivery") ?? false;
  const includeBag = watch("includeBag") ?? false;
  const watchedValues = watch();

  useEffect(() => {
    if (!isDelivery && includeBag) {
      setValue("includeBag", false, { shouldValidate: true });
    }
  }, [isDelivery, includeBag, setValue]);

  const pricing = useMemo(
    () =>
      calcOrderPricing(mounted ? items : [], {
        isDelivery,
        includeBag: isDelivery && includeBag,
      }),
    [mounted, items, isDelivery, includeBag]
  );

  const previewMessage = useMemo(() => {
    if (!mounted || items.length === 0) return "";
    return generateWhatsAppMessage(
      items,
      {
        customerName: watchedValues.customerName?.trim() || "Nama Kamu",
        whatsapp: watchedValues.whatsapp?.trim(),
        outlet: watchedValues.outlet?.trim() || "Big Mall Samarinda",
        notes: watchedValues.notes?.trim(),
        isDelivery,
        includeBag: isDelivery && includeBag,
      },
      pricing
    );
  }, [mounted, items, watchedValues, isDelivery, includeBag, pricing]);

  const onSubmit = (raw: CheckoutSchemaInput) => {
    const data: CheckoutSchemaOutput = checkoutSchema.parse(raw);
    if (items.length === 0) {
      addToast({
        title: "Keranjang masih kosong",
        description: "Tambahkan minimal 1 menu terlebih dahulu.",
        variant: "error",
      });
      return;
    }

    setLastCustomer({
      name: data.customerName,
      outlet: data.outlet,
      whatsapp: data.whatsapp ?? "",
    });

    const finalPricing = calcOrderPricing(items, {
      isDelivery: data.isDelivery,
      includeBag: data.includeBag,
    });

    const message = generateWhatsAppMessage(items, data, finalPricing);
    const waUrl = buildWhatsAppUrl(message);
    window.open(waUrl, "_blank", "noopener,noreferrer");

    addToast({
      title: "Pesanan siap dikirim",
      description: "Lanjutkan kirim pesan di WhatsApp Kak Ikyy.",
      variant: "success",
    });
  };

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      addToast({
        title: "Format pesan disalin",
        description: "Kamu bisa langsung tempel di WhatsApp.",
        variant: "gold",
      });
    } catch {
      addToast({ title: "Gagal menyalin pesan", variant: "error" });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-cream">
      {/* Crisp Ivory Top Header */}
      <header className="sticky top-0 z-40 glass-light border-b border-ink/[0.05] safe-top">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Kembali ke menu"
            className="h-10 w-10 rounded-full bg-white border border-ink/[0.08] shadow-sm flex items-center justify-center text-ink hover:border-espresso/35 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
          </Link>

          <h1 className="font-serif text-[21px] font-bold text-ink">
            Keranjang Order
          </h1>

          {mounted && items.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                clearCart();
                addToast({ title: "Keranjang dikosongkan", variant: "info" });
              }}
              aria-label="Kosongkan keranjang"
              className="h-10 w-10 rounded-full bg-white border border-ink/[0.08] shadow-sm flex items-center justify-center text-ink-secondary hover:text-danger transition-colors"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          ) : (
            <div className="h-10 w-10" />
          )}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-14 safe-bottom">
        {!mounted ? (
          <div className="rounded-[28px] bg-white border border-ink/[0.06] p-10 text-center text-ink-secondary text-sm shadow-soft">
            Memuat pesanan...
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[32px] bg-white border border-ink/[0.06] px-6 py-16 text-center flex flex-col items-center shadow-card"
          >
            <div className="h-16 w-16 rounded-full bg-cream-200 flex items-center justify-center mb-5">
              <ShoppingBag className="h-8 w-8 text-espresso" strokeWidth={1.8} />
            </div>
            <h2 className="font-serif text-[26px] font-bold text-ink">
              Keranjang masih kosong
            </h2>
            <p className="mt-2 text-[14px] text-ink-secondary max-w-sm leading-relaxed">
              Yuk pilih kopi favoritmu dari Fore, Kopi Kenangan, Janji Jiwa,
              atau Tomoro Coffee.
            </p>
            <Link href="/" className="mt-6">
              <Button size="lg">
                <span>Jelajahi Menu</span>
              </Button>
            </Link>
          </motion.div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* LEFT: Clean Ivory Form Card */}
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              {cartBrandNotices.length > 0 && (
                <div className="space-y-2.5">
                  {cartBrandNotices.map((notice) => (
                    <BrandNoticeBanner
                      key={notice.brand}
                      notice={notice}
                      compact
                    />
                  ))}
                </div>
              )}

              <section className="rounded-[28px] bg-white border border-ink/[0.06] p-5 sm:p-6 shadow-card space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-ink/[0.06]">
                  <span className="h-9 w-9 rounded-full bg-espresso-soft text-espresso flex items-center justify-center">
                    <Store className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h2 className="text-[15.5px] font-bold text-ink">
                      Detail Pemesanan
                    </h2>
                    <p className="text-[11.5px] text-ink-secondary">
                      Lengkapi data agar order diproses lebih cepat
                    </p>
                  </div>
                </div>

                {/* Nama */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="customerName"
                    className="text-[13px] font-semibold text-ink"
                  >
                    Nama Lengkap <span className="text-danger">*</span>
                  </label>
                  <Input
                    id="customerName"
                    placeholder="Contoh: Al-Ghani"
                    autoComplete="name"
                    error={errors.customerName?.message}
                    {...register("customerName")}
                  />
                  {errors.customerName && (
                    <p className="text-[12px] text-danger">
                      {errors.customerName.message}
                    </p>
                  )}
                </div>

                {/* WhatsApp */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="whatsapp"
                    className="text-[13px] font-semibold text-ink"
                  >
                    Nomor WhatsApp{" "}
                    <span className="text-ink-tertiary font-normal">
                      (opsional)
                    </span>
                  </label>
                  <Input
                    id="whatsapp"
                    type="tel"
                    inputMode="tel"
                    placeholder="Contoh: 081234567890"
                    autoComplete="tel"
                    error={errors.whatsapp?.message}
                    {...register("whatsapp")}
                  />
                  {errors.whatsapp && (
                    <p className="text-[12px] text-danger">
                      {errors.whatsapp.message}
                    </p>
                  )}
                </div>

                {/* Outlet */}
                <div className="space-y-2">
                  <label
                    htmlFor="outlet"
                    className="text-[13px] font-semibold text-ink"
                  >
                    Outlet / Cabang Tujuan{" "}
                    <span className="text-danger">*</span>
                  </label>
                  <Input
                    id="outlet"
                    placeholder="Contoh: Big Mall Samarinda"
                    error={errors.outlet?.message}
                    {...register("outlet")}
                  />
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {POPULAR_OUTLETS.slice(0, 5).map((outlet) => {
                      const active = watchedValues.outlet === outlet;
                      return (
                        <button
                          key={outlet}
                          type="button"
                          onClick={() =>
                            setValue("outlet", outlet, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors",
                            active
                              ? "bg-espresso border-espresso text-cream-50"
                              : "bg-cream-100 border-ink/[0.06] text-ink-secondary hover:text-ink"
                          )}
                        >
                          {outlet}
                        </button>
                      );
                    })}
                  </div>
                  {errors.outlet && (
                    <p className="text-[12px] text-danger">
                      {errors.outlet.message}
                    </p>
                  )}
                </div>

                {/* Catatan */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="notes"
                    className="text-[13px] font-semibold text-ink"
                  >
                    Catatan{" "}
                    <span className="text-ink-tertiary font-normal">
                      (opsional)
                    </span>
                  </label>
                  <Textarea
                    id="notes"
                    placeholder="Contoh: Titip di lobi utama, sedotan tambahan..."
                    error={errors.notes?.message}
                    {...register("notes")}
                  />
                </div>

                {/* Delivery & Tas */}
                <div className="pt-1 space-y-2.5">
                  <p className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-espresso" />
                    Opsi Pengantaran
                  </p>

                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[18px] border-2 p-3.5 cursor-pointer transition-all",
                      isDelivery
                        ? "bg-espresso-soft border-espresso"
                        : "bg-cream-100 border-transparent hover:border-espresso/25"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        className="sr-only"
                        {...register("isDelivery")}
                      />
                      <span
                        className={cn(
                          "h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors",
                          isDelivery
                            ? "bg-espresso border-espresso text-white"
                            : "bg-white border-ink/25"
                        )}
                      >
                        {isDelivery && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-bold text-ink">
                          Delivery
                        </p>
                        <p className="text-[11.5px] text-ink-secondary">
                          Diantar langsung ke lokasimu
                        </p>
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-espresso shrink-0 tabular-nums">
                      +{formatRupiah(DELIVERY_FEE)}
                    </span>
                  </label>

                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[18px] border-2 p-3.5 transition-all",
                      !isDelivery
                        ? "opacity-45 cursor-not-allowed bg-cream-100/70 border-transparent"
                        : includeBag
                          ? "cursor-pointer bg-roast-soft border-roast"
                          : "cursor-pointer bg-cream-100 border-transparent hover:border-roast/30"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        disabled={!isDelivery}
                        className="sr-only"
                        {...register("includeBag")}
                      />
                      <span
                        className={cn(
                          "h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors",
                          isDelivery && includeBag
                            ? "bg-roast border-roast text-white"
                            : "bg-white border-ink/25"
                        )}
                      >
                        {isDelivery && includeBag && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-bold text-ink">
                          Tambahan Tas
                        </p>
                        <p className="text-[11.5px] text-ink-secondary">
                          {isDelivery
                            ? "Tas pembawa aman untuk beberapa cup"
                            : "Aktifkan Delivery untuk memilih tas"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-roast shrink-0 tabular-nums">
                      +{formatRupiah(BAG_FEE)}
                    </span>
                  </label>
                </div>
              </section>
            </div>

            {/* RIGHT: Dramatic Curved Obsidian Cart Panel (Inspired by Reference Image 3 Left!) */}
            <div className="lg:col-span-6 order-1 lg:order-2 lg:sticky lg:top-24">
              <div className="rounded-[34px] bg-obsidian text-cream-50 p-5 sm:p-6 shadow-dock space-y-5">
                <div className="mx-auto -mt-1 w-10 h-1 rounded-full bg-white/20" />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-gold-light font-bold">
                      Ringkasan Pesanan
                    </p>
                    <h2 className="font-serif text-[22px] font-bold leading-tight">
                      {pricing.totalItems} Item Dipilih
                    </h2>
                  </div>
                  <Link
                    href="/"
                    className="rounded-full bg-white/10 hover:bg-white/20 px-3.5 py-1.5 text-[12px] font-semibold text-cream-50 transition-colors"
                  >
                    + Tambah
                  </Link>
                </div>

                {/* Items */}
                <div className="max-h-[360px] overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <CartItemRow
                        key={item.cartKey}
                        item={item}
                        onUpdateQty={updateQuantity}
                        onRemove={removeItem}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Crisp White Receipt Card nested inside Dark Panel */}
                <CheckoutSummary pricing={pricing} />

                {/* Tactile Swipe-to-Checkout Pill Button */}
                <div className="space-y-3 pt-1">
                  <div className="rounded-[16px] bg-white/[0.06] border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5">
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-300 shrink-0 mt-0.5" />
                    <p className="text-[11.5px] text-white/75 leading-relaxed">
                      <span className="font-semibold text-cream-50">
                        Aman & Transparan:
                      </span>{" "}
                      Stok dan total akhir dikonfirmasi dulu di WhatsApp resmi
                      (+62 856-5484-8429) sebelum transfer. Foto struk asli
                      outlet selalu disertakan.
                    </p>
                  </div>

                  <SwipeActionButton
                    label="Kirim Order WhatsApp"
                    variant="white"
                    isLoading={isSubmitting}
                    icon={<MessageCircle className="h-5 w-5" />}
                    onAction={() => formRef.current?.requestSubmit()}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPreview(true)}
                    className="w-full h-11 rounded-full bg-white/10 hover:bg-white/15 text-cream-50 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Eye className="h-4 w-4 text-gold-light" />
                    <span>Pratinjau Format Pesan</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau pesan WhatsApp"
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPreview(false)}
              className="absolute inset-0 bg-obsidian/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="relative w-full sm:max-w-lg max-h-[85dvh] flex flex-col rounded-t-[30px] sm:rounded-[28px] bg-white shadow-dock overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-ink/[0.06]">
                <h3 className="font-serif text-[20px] font-bold text-ink">
                  Pratinjau WhatsApp
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  aria-label="Tutup pratinjau"
                  className="h-9 w-9 rounded-full bg-cream-200 flex items-center justify-center text-ink-secondary hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <pre className="flex-1 overflow-y-auto p-5 text-[12.5px] leading-relaxed font-mono text-ink whitespace-pre-wrap bg-cream-100">
                {previewMessage}
              </pre>
              <div className="p-4 border-t border-ink/[0.06] flex gap-2.5 safe-bottom bg-white">
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={handleCopyPreview}
                >
                  <Copy className="h-4 w-4" />
                  <span>Salin Teks</span>
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  onClick={() => setShowPreview(false)}
                >
                  <span>Selesai</span>
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
