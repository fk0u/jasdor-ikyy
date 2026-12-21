import { z } from "zod";

export const checkoutSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter")
      .max(60, "Nama lengkap maksimal 60 karakter"),
    whatsapp: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => {
          if (!val) return true;
          const digits = val.replace(/\D/g, "");
          return digits.length >= 9 && digits.length <= 15;
        },
        { message: "Nomor WhatsApp tidak valid (contoh: 081234567890)" }
      ),
    outlet: z
      .string()
      .trim()
      .min(3, "Outlet / cabang tujuan wajib diisi")
      .max(100, "Nama outlet maksimal 100 karakter"),
    notes: z
      .string()
      .trim()
      .max(250, "Catatan maksimal 250 karakter")
      .optional(),
    isDelivery: z.boolean().default(false),
    includeBag: z.boolean().default(false),
  })
  .transform((data) => ({
    ...data,
    // Pastikan includeBag selalu false jika isDelivery tidak dicentang
    includeBag: data.isDelivery ? data.includeBag : false,
  }));

export type CheckoutSchemaInput = z.input<typeof checkoutSchema>;
export type CheckoutSchemaOutput = z.output<typeof checkoutSchema>;

export const brandEnum = z.enum([
  "Kopi Kenangan",
  "Janji Jiwa",
  "Tomoro Coffee",
  "Fore",
]);

export const sizeEnum = z.enum(["Regular", "Large"]);

export const productSchema = z
  .object({
    id: z.string().trim().min(1).max(80).optional(),
    brand: brandEnum,
    category: z.string().trim().min(2, "Kategori wajib diisi").max(40),
    name: z.string().trim().min(2, "Nama produk wajib diisi").max(80),
    description: z.string().trim().max(240).optional().default(""),
    image: z
      .string()
      .trim()
      .min(1, "Masukkan URL atau path gambar yang valid")
      .refine(
        (url) =>
          url.startsWith("https://") ||
          url.startsWith("http://") ||
          url.startsWith("/images/"),
        "Gunakan URL https://... atau path lokal /images/..."
      ),
    basePrice: z.coerce
      .number()
      .int("Harga asli harus berupa angka bulat")
      .min(1000, "Harga asli minimal Rp1.000")
      .max(1000000, "Harga asli tidak masuk akal"),
    promoPrice: z
      .union([z.coerce.number().int().min(0).max(1000000), z.literal("")])
      .optional()
      .transform((val) => {
        if (val === "" || val === undefined || val === 0) return undefined;
        return Number(val);
      }),
    largePriceDelta: z.coerce
      .number()
      .int()
      .min(0, "Tambahan harga Large tidak boleh negatif")
      .max(100000)
      .optional()
      .default(5000),
    isActive: z.boolean().default(true),
    isNew: z.boolean().optional().default(false),
    availableSizes: z
      .array(sizeEnum)
      .min(1, "Pilih minimal satu ukuran")
      .default(["Regular", "Large"]),
    hasTemperature: z.boolean().default(true),
    hasSugarLevel: z.boolean().optional().default(true),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(100),
  })
  .refine(
    (data) => {
      if (data.promoPrice === undefined) return true;
      return data.promoPrice < data.basePrice;
    },
    {
      message: "Harga promo harus lebih kecil dari harga asli",
      path: ["promoPrice"],
    }
  );

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormOutput = z.output<typeof productSchema>;
