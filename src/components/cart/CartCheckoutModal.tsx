"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Eye,
  Loader2,
  LocateFixed,
  MessageCircle,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { BAG_FEE, DELIVERY_FEE, POPULAR_OUTLETS } from "@/lib/constants";
import { calcOrderPricing, formatRupiah } from "@/lib/format";
import { formatDistance } from "@/lib/scraper";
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
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import type { BrandNotice } from "@/types";
import { cn } from "@/lib/utils";

interface CartCheckoutModalProps {
  notices?: BrandNotice[];
}

/**
 * Sat-set all-in-one Cart & Order Form Pop-up Modal.
 * Zero page navigation — review items, fill details, validate, and send straight to WhatsApp.
 */
export function CartCheckoutModal({ notices = [] }: CartCheckoutModalProps) {
  const mounted = useMounted();
  const isOpen = useUIStore((s) => s.isCartModalOpen);
  const setOpen = useUIStore((s) => s.setCartModalOpen);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const addToast = useUIStore((s) => s.addToast);

  const items = useCartStore((s) => s.items);
  const lastName = useCartStore((s) => s.lastName);
  const lastOutlet = useCartStore((s) => s.lastOutlet);
  const lastWhatsapp = useCartStore((s) => s.lastWhatsapp);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const saveRecentOrder = useCartStore((s) => s.saveRecentOrder);
  const setLastCustomer = useCartStore((s) => s.setLastCustomer);

  const [showPreview, setShowPreview] = useState(false);
  const [locatingNearest, setLocatingNearest] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleFindNearestOutlet = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      addToast({
        title: "GPS tidak tersedia",
        description: "Pilih atau ketik nama outlet secara manual.",
        variant: "info",
      });
      return;
    }
    setLocatingNearest(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const primaryBrand = items[0]?.brand;
          const params = new URLSearchParams({
            lat: String(pos.coords.latitude),
            lng: String(pos.coords.longitude),
            limit: "1",
          });
          if (primaryBrand) params.set("brand", primaryBrand);
          const res = await fetch(`/api/outlets?${params.toString()}`, {
            cache: "no-store",
          });
          const json = (await res.json()) as {
            outlets?: Array<{ name: string; distanceKm?: number | null }>;
          };
          const nearest = json.outlets?.[0];
          if (nearest) {
            setValue("outlet", nearest.name, { shouldValidate: true });
            addToast({
              title: "Outlet terdekat ditemukan",
              description:
                typeof nearest.distanceKm === "number"
                  ? `${nearest.name} (${formatDistance(nearest.distanceKm)})`
                  : nearest.name,
              variant: "success",
            });
          } else {
            addToast({
              title: "Outlet terdekat belum tersedia",
              description: "Silakan pilih dari daftar cabang.",
              variant: "info",
            });
          }
        } catch {
          addToast({
            title: "Gagal memuat outlet terdekat",
            variant: "error",
          });
        } finally {
          setLocatingNearest(false);
        }
      },
      () => {
        setLocatingNearest(false);
        addToast({
          title: "Lokasi opsional tidak diaktifkan",
          description: "Kamu tetap bisa pilih outlet manual di bawah.",
          variant: "info",
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
    );
  };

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
    if (!mounted || !isOpen) return;
    reset({
      customerName: lastName || "",
      whatsapp: lastWhatsapp || "",
      outlet: lastOutlet || selectedOutlet || "Big Mall Samarinda",
      notes: "",
      isDelivery: false,
      includeBag: false,
    });
    setShowPreview(false);
  }, [mounted, isOpen, lastName, lastOutlet, lastWhatsapp, selectedOutlet, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  const isDelivery = watch("isDelivery") ?? false;
  const includeBag = watch("includeBag") ?? false;
  const watchedValues = watch();

  useEffect(() => {
    if (!isDelivery && includeBag) {
      setValue("includeBag", false, { shouldValidate: true });
    }
  }, [isDelivery, includeBag, setValue]);

  const cartBrandNotices = useMemo(() => {
    const brandsInCart = new Set(items.map((i) => i.brand));
    return notices.filter(
      (n) =>
        n.isActive &&
        brandsInCart.has(n.brand) &&
        (n.title.trim() || n.message.trim())
    );
  }, [items, notices]);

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
      : "Lengkapi data pemesananmu.";

    addToast({
      title: "Data belum lengkap",
      description: firstMsg || "Periksa kolom yang ditandai merah.",
      variant: "error",
    });

    if (firstKey) {
      const el = document.getElementById(`modal-${firstKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus?.();
    }
  };

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      addToast({
        title: "Format pesan disalin",
        description: "Langsung tempel di WhatsApp.",
        variant: "gold",
      });
    } catch {
      addToast({ title: "Gagal menyalin pesan", variant: "error" });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang dan Form Pemesanan"
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center sm:p-phi-3"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: "100%", opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.85 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative w-full sm:max-w-[560px] max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[26px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            {/* Header */}
            <div className="px-phi-3 py-phi-2 border-b border-line flex items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink leading-tight">
                  Keranjang &amp; Order
                </h2>
                <p className="font-mono text-[11px] text-ink-secondary">
                  {pricing.totalItems} item ·{" "}
                  {formatRupiah(pricing.grandTotal)}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      addToast({
                        title: "Keranjang dikosongkan",
                        variant: "info",
                      });
                    }}
                    aria-label="Kosongkan keranjang"
                    className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-danger transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup keranjang"
                  className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-ink transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-phi-3 space-y-phi-3">
              {items.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center">
                  <div className="h-14 w-14 rounded-full bg-canvas-subtle border border-line flex items-center justify-center mb-4">
                    <ShoppingBag className="h-6 w-6 text-sage" strokeWidth={1.8} />
                  </div>
                  <p className="text-[17px] font-bold text-ink">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 text-[13px] text-ink-secondary max-w-xs">
                    Ketuk menu apa saja di halaman utama untuk mulai pesan.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setOpen(false)}
                    className="mt-5"
                  >
                    Pilih Menu
                  </Button>
                </div>
              ) : showPreview ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-bold text-ink">
                      Pratinjau Pesan WhatsApp
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowPreview(false)}
                      className="text-[12px] font-semibold text-sage hover:underline"
                    >
                      Kembali ke Form
                    </button>
                  </div>
                  <pre className="rounded-[16px] p-4 text-[12px] leading-relaxed font-mono text-ink whitespace-pre-wrap bg-canvas border border-line">
                    {previewMessage}
                  </pre>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleCopyPreview}
                    className="w-full"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Format Pesan</span>
                  </Button>
                </div>
              ) : (
                <form
                  ref={formRef}
                  onSubmit={handleSubmit(onSubmit, onInvalid)}
                  noValidate
                  className="space-y-phi-3"
                >
                  <QueueStatusBanner variant="compact" />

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

                  {/* Quick Order Data Form */}
                  <div className="rounded-[20px] bg-canvas border border-line p-4 space-y-3.5">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage font-semibold">
                      Data Pemesanan
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-customerName"
                          className="text-[12px] font-semibold text-ink"
                        >
                          Nama <span className="text-danger">*</span>
                        </label>
                        <Input
                          id="modal-customerName"
                          placeholder="Nama kamu"
                          autoComplete="name"
                          className="h-11"
                          error={errors.customerName?.message}
                          {...register("customerName")}
                        />
                        {errors.customerName && (
                          <p className="text-[11px] text-danger">
                            {errors.customerName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="modal-whatsapp"
                          className="text-[12px] font-semibold text-ink"
                        >
                          WhatsApp{" "}
                          <span className="text-ink-tertiary font-normal">
                            (opsional)
                          </span>
                        </label>
                        <Input
                          id="modal-whatsapp"
                          type="tel"
                          inputMode="tel"
                          placeholder="0812xxxx"
                          autoComplete="tel"
                          className="h-11"
                          error={errors.whatsapp?.message}
                          {...register("whatsapp")}
                        />
                        {errors.whatsapp && (
                          <p className="text-[11px] text-danger">
                            {errors.whatsapp.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="modal-outlet"
                          className="text-[12px] font-semibold text-ink"
                        >
                          Outlet Tujuan <span className="text-danger">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleFindNearestOutlet}
                          disabled={locatingNearest}
                          className="inline-flex items-center gap-1 rounded-full bg-sage/12 border border-sage/30 px-2.5 py-0.5 text-[11px] font-semibold text-sage hover:border-sage transition-colors disabled:opacity-60"
                        >
                          {locatingNearest ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <LocateFixed className="h-3 w-3" />
                          )}
                          <span>
                            {locatingNearest ? "Mencari..." : "Terdekat (GPS)"}
                          </span>
                        </button>
                      </div>
                      <Input
                        id="modal-outlet"
                        placeholder="Contoh: Big Mall Samarinda"
                        className="h-11"
                        error={errors.outlet?.message}
                        {...register("outlet")}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {POPULAR_OUTLETS.slice(0, 4).map((outlet) => {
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
                                  ? "bg-sage border-sage text-canvas font-semibold"
                                  : "bg-canvas-elevated border-line text-ink-secondary hover:text-ink"
                              )}
                            >
                              {outlet}
                            </button>
                          );
                        })}
                      </div>
                      {errors.outlet && (
                        <p className="text-[11px] text-danger">
                          {errors.outlet.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="modal-notes"
                        className="text-[12px] font-semibold text-ink"
                      >
                        Catatan{" "}
                        <span className="text-ink-tertiary font-normal">
                          (opsional)
                        </span>
                      </label>
                      <Textarea
                        id="modal-notes"
                        placeholder="Titip lobi, tambahan sedotan, dll..."
                        className="min-h-[64px]"
                        error={errors.notes?.message}
                        {...register("notes")}
                      />
                    </div>

                    {/* Compact Delivery & Bag Toggles */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                      <label
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[14px] border px-3 py-2.5 cursor-pointer transition-colors",
                          isDelivery
                            ? "bg-sage/12 border-sage/45"
                            : "bg-canvas-elevated border-line"
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            className="sr-only"
                            {...register("isDelivery")}
                          />
                          <span
                            className={cn(
                              "h-4.5 w-4.5 rounded-[5px] border flex items-center justify-center shrink-0",
                              isDelivery
                                ? "bg-sage border-sage text-canvas"
                                : "border-line-strong"
                            )}
                          >
                            {isDelivery && (
                              <Check className="h-3 w-3" strokeWidth={3} />
                            )}
                          </span>
                          <span className="text-[12.5px] font-semibold text-ink inline-flex items-center gap-1 truncate">
                            <Truck className="h-3.5 w-3.5 text-sage shrink-0" />
                            Delivery
                          </span>
                        </span>
                        <span className="font-mono text-[11px] font-bold text-sage shrink-0">
                          +{formatRupiah(DELIVERY_FEE)}
                        </span>
                      </label>

                      <label
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[14px] border px-3 py-2.5 transition-colors",
                          !isDelivery
                            ? "opacity-45 cursor-not-allowed bg-canvas-subtle/60 border-line"
                            : includeBag
                              ? "cursor-pointer bg-roast/12 border-roast/45"
                              : "cursor-pointer bg-canvas-elevated border-line"
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            disabled={!isDelivery}
                            className="sr-only"
                            {...register("includeBag")}
                          />
                          <span
                            className={cn(
                              "h-4.5 w-4.5 rounded-[5px] border flex items-center justify-center shrink-0",
                              isDelivery && includeBag
                                ? "bg-roast border-roast text-canvas"
                                : "border-line-strong"
                            )}
                          >
                            {isDelivery && includeBag && (
                              <Check className="h-3 w-3" strokeWidth={3} />
                            )}
                          </span>
                          <span className="text-[12.5px] font-semibold text-ink truncate">
                            + Tas
                          </span>
                        </span>
                        <span className="font-mono text-[11px] font-bold text-roast shrink-0">
                          +{formatRupiah(BAG_FEE)}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Cart Items + Receipt */}
                  <div className="rounded-[20px] bg-canvas border border-line px-4 py-1">
                    {items.map((item) => (
                      <CartItemRow
                        key={item.cartKey}
                        item={item}
                        onUpdateQty={updateQuantity}
                        onRemove={(key) => {
                          removeItem(key);
                          addToast({
                            title: "Item dihapus",
                            description: item.name,
                            variant: "info",
                          });
                        }}
                      />
                    ))}
                  </div>

                  <CheckoutSummary pricing={pricing} />
                </form>
              )}
            </div>

            {/* Sticky Modal Footer CTA */}
            {items.length > 0 && (
              <div className="px-phi-3 py-phi-2 border-t border-line bg-canvas-elevated safe-bottom flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPreview((p) => !p)}
                  aria-label="Pratinjau pesan WhatsApp"
                  title="Pratinjau Pesan"
                  className="h-12 w-12 rounded-full bg-canvas-subtle border border-line hover:border-sage/45 flex items-center justify-center text-ink-secondary hover:text-ink shrink-0 transition-colors"
                >
                  <Eye className="h-4.5 w-4.5" />
                </button>
                <Button
                  type="button"
                  size="lg"
                  isLoading={isSubmitting}
                  onClick={() => {
                    if (showPreview) {
                      setShowPreview(false);
                      return;
                    }
                    formRef.current?.requestSubmit();
                  }}
                  className="flex-1 h-12"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>
                    {showPreview
                      ? "Lanjut Kirim Order"
                      : `Kirim Order WA · ${formatRupiah(pricing.grandTotal)}`}
                  </span>
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
