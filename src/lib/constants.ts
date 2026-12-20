import type {
  BrandName,
  IceLevelOption,
  PromoBanner,
  SugarLevelOption,
  TemperatureOption,
} from "@/types";

export const APP_NAME = "IKYY JASDOR";
export const APP_TAGLINE = "Jastip Kopi Favoritmu";
export const APP_SUBTAGLINE = "Nikmati Kopi Pilihan, Harga Terjangkau";

/** Nomor WhatsApp tujuan (tanpa +, awalan 62) */
export const WHATSAPP_NUMBER = "6285654848429";

/** Password admin default (override via env ADMIN_PASSWORD di server) */
export const DEFAULT_ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD || "ikyyjasdor2025";

/** Biaya Layanan & Tambahan */
export const SERVICE_FEE = 1000; // Biaya Jasa flat per order
export const DELIVERY_FEE = 12000; // Biaya Delivery (+Rp12.000)
export const BAG_FEE = 8000; // Biaya Tas (+Rp8.000), hanya jika Delivery aktif
export const DEFAULT_LARGE_PRICE_DELTA = 5000;

export const BRANDS: {
  name: BrandName;
  shortName: string;
  tagline: string;
  accentHex: string;
  signature: string;
}[] = [
  {
    name: "Fore",
    shortName: "Fore",
    tagline: "Arabica modern & signature latte lembut",
    accentHex: "#4ADE80",
    signature: "Bumi Latte · Aren Latte",
  },
  {
    name: "Kopi Kenangan",
    shortName: "Kenangan",
    tagline: "Kopi susu gula aren ikonik favorit harian",
    accentHex: "#F59E0B",
    signature: "Kenangan Mantan · Thai Tea",
  },
  {
    name: "Janji Jiwa",
    shortName: "Janji Jiwa",
    tagline: "Classic kopi & toast hangat dari hati",
    accentHex: "#E5E7EB",
    signature: "Es Kopi Susu · Jiwa Toast",
  },
  {
    name: "Tomoro Coffee",
    shortName: "Tomoro",
    tagline: "100% Arabica panggang segar & frappe creamy",
    accentHex: "#FB923C",
    signature: "Tomoro Aren · Manuka Oat",
  },
];

export const DEFAULT_CATEGORIES = [
  "Coffee",
  "Non-Coffee",
  "Frappe",
  "Food",
];

export const TEMPERATURE_OPTIONS: {
  value: TemperatureOption;
  label: string;
}[] = [
  { value: "Ice", label: "Ice" },
  { value: "Hot", label: "Hot" },
];

export const ICE_LEVEL_OPTIONS: IceLevelOption[] = ["Less", "Normal", "Extra"];

export const SUGAR_LEVEL_OPTIONS: SugarLevelOption[] = [
  "No Sugar",
  "Less Sugar",
  "Normal",
  "Extra",
];

export const POPULAR_OUTLETS = [
  "Big Mall Samarinda",
  "Plaza Mulia Samarinda",
  "SCP (Samarinda Central Plaza)",
  "LEM (Lembuswana) Samarinda",
  "Pahlawan Samarinda",
  "Juanda Samarinda",
  "Bung Tomo Samarinda",
];

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: "promo-fore-bumi",
    badge: "SIGNATURE HEMAT",
    title: "Bumi Latte & Aren Series",
    subtitle: "Diskon s/d 22% khusus pemesanan lewat IKYY JASDOR hari ini.",
    ctaLabel: "Lihat Menu Fore",
    brandFilter: "Fore",
    accent: "gold",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "promo-kenangan",
    badge: "BEST SELLER",
    title: "Kopi Kenangan Mantan",
    subtitle: "Pesan cepat tanpa antre, biaya jasa cuma Rp1.000 per order.",
    ctaLabel: "Pesan Sekarang",
    brandFilter: "Kopi Kenangan",
    accent: "amber",
    image:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "promo-tomoro",
    badge: "ARABICA EDITION",
    title: "Tomoro Coffee & Frappe",
    subtitle: "Pilih level gula, es, dan ukuran favoritmu sebelum checkout.",
    ctaLabel: "Jelajahi Tomoro",
    brandFilter: "Tomoro Coffee",
    accent: "emerald",
    image:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "promo-janjijiwa",
    badge: "COMBO SANTAI",
    title: "Janji Jiwa & Jiwa Toast",
    subtitle: "Kopi hangat plus roti panggang renyah siap temani aktivitasmu.",
    ctaLabel: "Lihat Janji Jiwa",
    brandFilter: "Janji Jiwa",
    accent: "slate",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80",
  },
];

export const FALLBACK_COFFEE_IMAGE =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80";
