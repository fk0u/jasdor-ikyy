"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, type FieldErrors } from "react-hook-form";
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
import { QueueStatusBanner } from "@/components/home/QueueStatusBanner";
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
  const saveRecentOrder = useCartStore((s) => s.saveRecentOrder);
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
    saveRecentOrder(data.outlet);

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

  const onInvalid = (fieldErrors: FieldErrors<CheckoutSchemaInput>) => {
    const firstKey = Object.keys(fieldErrors)[0] as
      | keyof CheckoutSchemaInput
      | undefined;
    const firstMsg = firstKey
      ? fieldErrors[firstKey]?.message
      : "Periksa kembali data pemesananmu.";

    addToast({
      title: "Data pemesanan belum lengkap",
      description: firstMsg || "Lengkapi kolom wajib yang ditandai merah.",
      variant: "error",
    });

    if (firstKey) {
      const el = document.getElementById(firstKey);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus?.();
    }
  };

  const handleRemoveItem = (cartKey: string, name: string) => {
    removeItem(cartKey);
    addToast({
      title: "Item dihapus",
      description: name,
      variant: "info",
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
    <div className="min-h-[100dvh] flex flex-col bg-canvas">
      {/* Frosted Dark Header — Golden Ratio Padding */}
      <header className="sticky top-0 z-40 glass-header safe-top">
        <div className="mx-auto max-w-5xl px-phi-3 sm:px-phi-4 py-phi-2 flex items-center justify-between gap-phi-2">
          <Link
            href="/"
            aria-label="Kembali ke menu"
            className="h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink hover:border-sage/40 transition-colors"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={2.2} />
          </Link>

          <h1 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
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
              className="h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink-secondary hover:text-danger transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-10 w-10" />
          )}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-phi-3 sm:px-phi-4 pt-phi-3 pb-phi-5 safe-bottom">
        {!mounted ? (
          <div className="rounded-[26px] bg-canvas-elevated border border-line p-10 text-center text-ink-secondary text-sm">
            Memuat pesanan...
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[28px] bg-canvas-elevated border border-line px-6 py-16 text-center flex flex-col items-center"
          >
            <div className="h-16 w-16 rounded-full bg-canvas-subtle border border-line flex items-center justify-center mb-5">
              <ShoppingBag className="h-7 w-7 text-sage" strokeWidth={1.8} />
            </div>
            <h2 className="text-[24px] font-bold tracking-[-0.03em] text-ink">
              Keranjang masih kosong
            </h2>
            <p className="mt-2 text-[14px] text-ink-secondary max-w-sm leading-relaxed">
              Yuk pilih kopi favoritmu dari Fore, Kopi Kenangan, Janji Jiwa,
              atau Tomoro Coffee.
            </p>
            <Link href="/menu" className="mt-6">
              <Button size="lg">
                <span>Jelajahi Menu</span>
              </Button>
            </Link>
          </motion.div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            noValidate
            className="space-y-phi-3"
          >
            {/* CARD 1 (ATAS): Data Detail Pemesanan */}
            <div className="space-y-phi-2">
              {cartBrandNotices.length > 0 && (
                <div className="space-y-2">
                  {cartBrandNotices.map((notice) => (
                    <BrandNoticeBanner
                      key={notice.brand}
                      notice={notice}
                      compact
                    />
                  ))}
                </div>
              )}

              <section className="rounded-[26px] bg-canvas-elevated border border-line p-phi-3 sm:p-phi-4 space-y-phi-3">
                <div className="flex items-center gap-3 pb-3.5 border-b border-line">
                  <span className="h-9 w-9 rounded-full bg-sage/12 border border-sage/25 text-sage flex items-center justify-center">
                    <Store className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-sage font-semibold">
                      Langkah 01
                    </p>
                    <h2 className="text-[16px] font-bold text-ink leading-tight">
                      Data Detail Pemesanan
                    </h2>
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
                              ? "bg-sage border-sage text-canvas"
                              : "bg-canvas-subtle border-line text-ink-secondary hover:text-ink"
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
                    <Truck className="h-4 w-4 text-sage" />
                    Opsi Pengantaran
                  </p>

                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[18px] border p-3.5 cursor-pointer transition-colors",
                      isDelivery
                        ? "bg-sage/12 border-sage/45"
                        : "bg-canvas-subtle border-line hover:border-line-strong"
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
                            ? "bg-sage border-sage text-canvas"
                            : "bg-canvas-elevated border-line-strong"
                        )}
                      >
                        {isDelivery && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-ink">
                          Delivery
                        </p>
                        <p className="text-[11.5px] text-ink-secondary">
                          Diantar langsung ke lokasimu
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[12.5px] font-bold text-sage shrink-0 tabular-nums">
                      +{formatRupiah(DELIVERY_FEE)}
                    </span>
                  </label>

                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[18px] border p-3.5 transition-colors",
                      !isDelivery
                        ? "opacity-45 cursor-not-allowed bg-canvas-subtle/60 border-line"
                        : includeBag
                          ? "cursor-pointer bg-roast/12 border-roast/45"
                          : "cursor-pointer bg-canvas-subtle border-line hover:border-line-strong"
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
                            ? "bg-roast border-roast text-canvas"
                            : "bg-canvas-elevated border-line-strong"
                        )}
                      >
                        {isDelivery && includeBag && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-ink">
                          Tambahan Tas
                        </p>
                        <p className="text-[11.5px] text-ink-secondary">
                          {isDelivery
                            ? "Tas pembawa aman untuk beberapa cup"
                            : "Aktifkan Delivery untuk memilih tas"}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[12.5px] font-bold text-roast shrink-0 tabular-nums">
                      +{formatRupiah(BAG_FEE)}
                    </span>
                  </label>
                </div>
              </section>
            </div>

            {/* CARD 2 (BAWAH): Daftar Keranjang & Rincian Pembayaran */}
            <section className="rounded-[26px] bg-canvas-elevated border border-line text-ink p-phi-3 sm:p-phi-4 shadow-soft space-y-phi-3">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-sage font-semibold">
                    Langkah 02 · Keranjang
                  </p>
                  <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.03em] leading-tight">
                    {pricing.totalItems} Item Dipilih
                  </h2>
                </div>
                <Link
                  href="/menu"
                  className="rounded-full bg-canvas-subtle border border-line-strong hover:border-sage/40 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors"
                >
                  + Tambah Menu
                </Link>
              </div>

              {/* Items */}
              <div>
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <CartItemRow
                      key={item.cartKey}
                      item={item}
                      onUpdateQty={updateQuantity}
                      onRemove={(key) => handleRemoveItem(key, item.name)}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {/* Receipt Summary */}
              <CheckoutSummary pricing={pricing} />

              {/* Checkout Actions */}
              <div className="space-y-3 pt-1">
                <QueueStatusBanner variant="compact" />

                <div className="rounded-[16px] bg-canvas-subtle border border-line px-3.5 py-2.5 flex items-start gap-2.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-sage shrink-0 mt-0.5" />
                  <p className="text-[11.5px] text-ink-secondary leading-relaxed">
                    <span className="font-semibold text-ink">
                      Konfirmasi Resmi:
                    </span>{" "}
                    Stok dan total akhir dikonfirmasi dulu di WhatsApp resmi
                    (+62 856-5484-8429) sebelum transfer.
                  </p>
                </div>

                <SwipeActionButton
                  label="Kirim Order WhatsApp"
                  variant="sage"
                  isLoading={isSubmitting}
                  icon={<MessageCircle className="h-5 w-5" />}
                  onAction={() => formRef.current?.requestSubmit()}
                />

                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="w-full h-11 rounded-full bg-canvas-subtle border border-line hover:border-sage/35 text-ink text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Eye className="h-4 w-4 text-sage" />
                  <span>Pratinjau Format Pesan</span>
                </button>
              </div>
            </section>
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
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: 32, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 32, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="relative w-full sm:max-w-lg max-h-[85dvh] flex flex-col rounded-t-[28px] sm:rounded-[26px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-line">
                <h3 className="text-[18px] font-bold tracking-[-0.02em] text-ink">
                  Pratinjau WhatsApp
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  aria-label="Tutup pratinjau"
                  className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <pre className="flex-1 overflow-y-auto p-5 text-[12.5px] leading-relaxed font-mono text-ink whitespace-pre-wrap bg-canvas">
                {previewMessage}
              </pre>
              <div className="p-4 border-t border-line flex gap-2.5 safe-bottom bg-canvas-elevated">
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
