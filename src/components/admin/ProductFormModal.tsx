"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Image as ImageIcon, X } from "lucide-react";
import type { Product, SizeOption } from "@/types";
import {
  BRANDS,
  DEFAULT_CATEGORIES,
  FALLBACK_COFFEE_IMAGE,
} from "@/lib/constants";
import {
  productSchema,
  type ProductFormInput,
  type ProductFormOutput,
} from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (values: ProductFormOutput, existingId?: string) => Promise<void>;
}

export function ProductFormModal({
  isOpen,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand: "Fore",
      category: "Coffee",
      name: "",
      description: "",
      image: FALLBACK_COFFEE_IMAGE,
      basePrice: 25000,
      promoPrice: undefined,
      largePriceDelta: 5000,
      isActive: true,
      isNew: false,
      availableSizes: ["Regular", "Large"],
      hasTemperature: true,
      hasSugarLevel: true,
      sortOrder: 10,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      reset({
        id: editingProduct.id,
        brand: editingProduct.brand,
        category: editingProduct.category,
        name: editingProduct.name,
        description: editingProduct.description ?? "",
        image: editingProduct.image,
        basePrice: editingProduct.basePrice,
        promoPrice: editingProduct.promoPrice ?? "",
        largePriceDelta: editingProduct.largePriceDelta ?? 5000,
        isActive: editingProduct.isActive,
        isNew: Boolean(editingProduct.isNew),
        availableSizes: editingProduct.availableSizes,
        hasTemperature: editingProduct.hasTemperature,
        hasSugarLevel: editingProduct.hasSugarLevel ?? true,
        sortOrder: editingProduct.sortOrder ?? 100,
      });
    } else {
      reset({
        brand: "Fore",
        category: "Coffee",
        name: "",
        description: "",
        image: FALLBACK_COFFEE_IMAGE,
        basePrice: 25000,
        promoPrice: "",
        largePriceDelta: 5000,
        isActive: true,
        isNew: true,
        availableSizes: ["Regular", "Large"],
        hasTemperature: true,
        hasSugarLevel: true,
        sortOrder: 100,
      });
    }
  }, [isOpen, editingProduct, reset]);

  const previewUrl = watch("image");

  const onSubmit = async (raw: ProductFormInput) => {
    const data = productSchema.parse(raw);
    await onSave(data, editingProduct?.id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? "Edit Produk" : "Tambah Produk"}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="relative w-full sm:max-w-xl max-h-[92dvh] flex flex-col rounded-t-[32px] sm:rounded-[28px] bg-cream-50 shadow-dock overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-ink/[0.06] bg-white">
              <div>
                <h2 className="font-serif text-[22px] font-bold text-ink">
                  {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
                </h2>
                <p className="text-[12px] text-ink-secondary">
                  Perubahan langsung tampil di katalog customer.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup form"
                className="h-9 w-9 rounded-full bg-cream-200 flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Brand
                  </label>
                  <Select error={errors.brand?.message} {...register("brand")}>
                    {BRANDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Kategori
                  </label>
                  <Input
                    list="category-suggestions"
                    placeholder="Coffee / Non-Coffee / Frappe / Food"
                    error={errors.category?.message}
                    {...register("category")}
                  />
                  <datalist id="category-suggestions">
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  {errors.category && (
                    <p className="text-[11.5px] text-danger">
                      {errors.category.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-ink">
                  Nama Produk
                </label>
                <Input
                  placeholder="Contoh: Bumi Latte"
                  error={errors.name?.message}
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-[11.5px] text-danger">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-ink">
                  Deskripsi Singkat
                </label>
                <Textarea
                  placeholder="Jelaskan karakter rasa produk..."
                  error={errors.description?.message}
                  {...register("description")}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-ink">
                  URL Gambar Produk
                </label>
                <div className="flex gap-3 items-start">
                  <div className="h-12 w-12 rounded-[14px] overflow-hidden bg-cream-200 border border-ink/[0.08] shrink-0 flex items-center justify-center">
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            FALLBACK_COFFEE_IMAGE;
                        }}
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-ink-tertiary" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <Input
                      placeholder="https://images.unsplash.com/..."
                      error={errors.image?.message}
                      {...register("image")}
                    />
                    {errors.image && (
                      <p className="text-[11.5px] text-danger">
                        {errors.image.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Harga Asli (Rp)
                  </label>
                  <Input
                    type="number"
                    min={1000}
                    step={500}
                    error={errors.basePrice?.message}
                    {...register("basePrice")}
                  />
                  {errors.basePrice && (
                    <p className="text-[11.5px] text-danger">
                      {errors.basePrice.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Harga Promo (Rp)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    step={500}
                    placeholder="Opsional"
                    error={errors.promoPrice?.message}
                    {...register("promoPrice")}
                  />
                  {errors.promoPrice && (
                    <p className="text-[11.5px] text-danger">
                      {errors.promoPrice.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Tambah Large (Rp)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    step={500}
                    {...register("largePriceDelta")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Ukuran Tersedia
                  </label>
                  <Controller
                    control={control}
                    name="availableSizes"
                    render={({ field }) => {
                      const toggle = (size: SizeOption) => {
                        const current = field.value ?? [];
                        const next = current.includes(size)
                          ? current.filter((s) => s !== size)
                          : [...current, size];
                        field.onChange(next);
                      };
                      return (
                        <div className="flex gap-2">
                          {(["Regular", "Large"] as SizeOption[]).map((s) => {
                            const active = (field.value ?? []).includes(s);
                            return (
                              <button
                                key={s}
                                type="button"
                                onClick={() => toggle(s)}
                                className={cn(
                                  "flex-1 h-11 rounded-full border text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all",
                                  active
                                    ? "bg-espresso border-espresso text-cream-50"
                                    : "bg-white border-ink/[0.1] text-ink-secondary"
                                )}
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      );
                    }}
                  />
                  {errors.availableSizes && (
                    <p className="text-[11.5px] text-danger">
                      {errors.availableSizes.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-ink">
                    Urutan Tampil
                  </label>
                  <Input type="number" min={0} {...register("sortOrder")} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[
                  { name: "isActive" as const, label: "Aktif" },
                  { name: "isNew" as const, label: "Badge New" },
                  { name: "hasTemperature" as const, label: "Hot / Ice" },
                  { name: "hasSugarLevel" as const, label: "Opsi Gula" },
                ].map((toggle) => (
                  <Controller
                    key={toggle.name}
                    control={control}
                    name={toggle.name}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(!field.value)}
                        className={cn(
                          "h-10 rounded-full border px-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all",
                          field.value
                            ? "bg-obsidian border-obsidian text-cream-50"
                            : "bg-white border-ink/[0.1] text-ink-tertiary"
                        )}
                      >
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            field.value ? "bg-gold" : "bg-ink/20"
                          )}
                        />
                        {toggle.label}
                      </button>
                    )}
                  />
                ))}
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-ink/[0.07]">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Batal
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  {editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
