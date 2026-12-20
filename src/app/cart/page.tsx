"use client";

import { useEffect, useMemo, useState } from "react";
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
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import {
  BAG_FEE,
  DELIVERY_FEE,
  POPULAR_OUTLETS,
} from "@/lib/constants";
import { calcOrderPricing, formatRupiah } from "@/lib/format";
import {
  checkoutSchema,
  type CheckoutSchemaInput,
  type CheckoutSchemaOutput,
} from "@/lib/validation";
import {
  buildWhatsAppUrl,
  generateWhatsAppMessage,
} from "@/lib/whatsapp";
import { StickyHeader } from "@/components/layout/StickyHeader";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CheckoutSummary } from "@/components/cart/CheckoutSummary";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const lastName = useCartStore((s) => s.lastName);
  const lastOutlet = useCartStore((s) => s.lastOutlet);
  const lastWhatsapp = useCartStore((s) => s.lastWhatsapp);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const setLastCustomer = useCartStore((s) => s.setLastCustomer);
  const addToast = useUIStore((s) => s.addToast);

  const [showPreview, setShowPreview] = useState(false);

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

  // Restore last customer info after hydration
  useEffect(() => {
    if (!mounted) return;
    reset({
      customerName: lastName || "",
      whatsapp: lastWhatsapp || "",
      outlet: lastOutlet || "",
      notes: "",
      isDelivery: false,
      includeBag: false,
    });
  }, [mounted, lastName, lastOutlet, lastWhatsapp, reset]);

  const isDelivery = watch("isDelivery") ?? false;
  const includeBag = watch("includeBag") ?? false;
  const watchedValues = watch();

  // Auto-uncheck includeBag if delivery is unchecked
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
      addToast({
        title: "Gagal menyalin pesan",
        variant: "error",
      });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StickyHeader showBrandSwitcher={false} />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-16 safe-bottom">
        {/* Back Link */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-ink-secondary hover:text-gold-light transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Menu</span>
          </Link>

          {mounted && items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearCart();
                addToast({
                  title: "Keranjang dikosongkan",
                  variant: "info",
                });
              }}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-tertiary hover:text-danger transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Semua</span>
            </button>
          )}
        </div>

        <div className="mb-6">
          <h1 className="font-serif text-[28px] sm:text-[34px] font-semibold leading-tight text-ink">
            Pesanan Kamu
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-secondary">
            Periksa detail item & lengkapi data sebelum mengirim via WhatsApp.
          </p>
        </div>

        {/* Loading / Hydration */}
        {!mounted ? (
          <div className="rounded-[22px] bg-obsidian-800/70 border border-white/[0.07] p-8 text-center text-ink-secondary text-sm">
            Memuat pesanan...
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[26px] bg-obsidian-800/70 border border-white/[0.08] px-6 py-16 text-center flex flex-col items-center"
          >
            <div className="h-16 w-16 rounded-[20px] bg-gold/12 border border-gold/30 flex items-center justify-center mb-5">
              <ShoppingBag
                className="h-8 w-8 text-gold-light"
                strokeWidth={1.6}
              />
            </div>
            <h2 className="font-serif text-[24px] font-semibold text-ink">
              Keranjang masih kosong
            </h2>
            <p className="mt-2 text-[14px] text-ink-secondary max-w-sm leading-relaxed">
              Pilih kopi favorit dari Fore, Kopi Kenangan, Janji Jiwa, atau
              Tomoro Coffee untuk mulai memesan.
            </p>
            <Link href="/" className="mt-6">
              <Button size="lg">
                <span>Jelajahi Menu</span>
              </Button>
            </Link>
          </motion.div>
        ) : (
          /* Filled Cart Layout */
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left Column: Items + Customer Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Items List */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-ink">
                    Daftar Menu ({pricing.totalItems} item)
                  </h2>
                  <Link
                    href="/"
                    className="text-[12.5px] font-medium text-gold-light hover:underline"
                  >
                    + Tambah Lagi
                  </Link>
                </div>

                <div className="space-y-3">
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
              </section>

              {/* Form Data Pemesan */}
              <section className="rounded-[22px] bg-obsidian-800/80 border border-white/[0.08] p-5 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
                  <Store className="h-4.5 w-4.5 text-gold-light" />
                  <h2 className="text-[15px] font-semibold text-ink">
                    Detail Pemesanan
                  </h2>
                </div>

                {/* Nama Lengkap */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="customerName"
                    className="text-[13px] font-medium text-ink"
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
                    className="text-[13px] font-medium text-ink"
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
                    className="text-[13px] font-medium text-ink"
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
                            "rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors",
                            active
                              ? "bg-gold/15 border-gold/45 text-gold-light"
                              : "bg-white/[0.04] border-white/[0.08] text-ink-secondary hover:text-ink hover:border-white/[0.16]"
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
                    className="text-[13px] font-medium text-ink"
                  >
                    Catatan{" "}
                    <span className="text-ink-tertiary font-normal">
                      (opsional)
                    </span>
                  </label>
                  <Textarea
                    id="notes"
                    placeholder="Contoh: Titip di lobi utama, minta sedotan tambahan..."
                    error={errors.notes?.message}
                    {...register("notes")}
                  />
                  {errors.notes && (
                    <p className="text-[12px] text-danger">
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                {/* Delivery & Bag Checkboxes */}
                <div className="pt-2 space-y-2.5">
                  <p className="text-[13px] font-medium text-ink inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-gold-light" />
                    Opsi Pengantaran
                  </p>

                  {/* Delivery */}
                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[15px] border p-3.5 cursor-pointer transition-all",
                      isDelivery
                        ? "bg-gold/12 border-gold/45"
                        : "bg-obsidian-900/70 border-white/[0.08] hover:border-white/[0.16]"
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
                            ? "bg-gold-gradient border-gold text-obsidian-950"
                            : "bg-obsidian-800 border-white/25"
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
                    <span className="text-[13px] font-semibold text-gold-light shrink-0 tabular-nums">
                      +{formatRupiah(DELIVERY_FEE)}
                    </span>
                  </label>

                  {/* Bag (only active if Delivery checked) */}
                  <label
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[15px] border p-3.5 transition-all",
                      !isDelivery
                        ? "opacity-45 cursor-not-allowed bg-obsidian-900/40 border-white/[0.05]"
                        : includeBag
                          ? "cursor-pointer bg-gold/12 border-gold/45"
                          : "cursor-pointer bg-obsidian-900/70 border-white/[0.08] hover:border-white/[0.16]"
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
                            ? "bg-gold-gradient border-gold text-obsidian-950"
                            : "bg-obsidian-800 border-white/25"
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
                    <span className="text-[13px] font-semibold text-gold-light shrink-0 tabular-nums">
                      +{formatRupiah(BAG_FEE)}
                    </span>
                  </label>
                </div>
              </section>
            </div>

            {/* Right Column: Payment Summary & Submit */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
              <CheckoutSummary pricing={pricing} />

              <div className="space-y-2.5">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full h-14 text-[15px]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Kirim Order via WhatsApp</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowPreview(true)}
                  className="w-full"
                >
                  <Eye className="h-4 w-4 text-gold" />
                  <span>Pratinjau Format Pesan</span>
                </Button>
              </div>

              <p className="text-center text-[11.5px] text-ink-tertiary leading-relaxed px-2">
                Dengan menekan kirim, WhatsApp akan terbuka dengan ringkasan
                pesanan lengkap yang siap dikirim ke Kak Ikyy.
              </p>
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
            className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPreview(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="relative w-full sm:max-w-lg max-h-[85dvh] flex flex-col rounded-t-[26px] sm:rounded-[24px] bg-obsidian-850 border border-white/[0.1] shadow-elevated overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
                <h3 className="text-[15px] font-semibold text-ink">
                  Pratinjau Pesan WhatsApp
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  aria-label="Tutup pratinjau"
                  className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-ink-secondary hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <pre className="flex-1 overflow-y-auto p-5 text-[12.5px] leading-relaxed font-mono text-ink whitespace-pre-wrap bg-obsidian-950/60">
                {previewMessage}
              </pre>
              <div className="p-4 border-t border-white/[0.08] flex gap-2.5 safe-bottom">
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
