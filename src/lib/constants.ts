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
export const SERVICE_FEE = 1000;
export const DELIVERY_FEE = 12000;
export const BAG_FEE = 8000;
export const DEFAULT_LARGE_PRICE_DELTA = 5000;

export interface BrandTheme {
  name: BrandName;
  shortName: string;
  logo: string;
  tagline: string;
  accentHex: string;
  tintBg: string; // Soft neutral stone hero backdrop
  tintBorder: string;
  tintBadgeBg: string;
  tintBadgeText: string;
  signature: string;
  rating: string;
}

export const BRANDS: BrandTheme[] = [
  {
    name: "Fore",
    shortName: "Fore",
    logo: "/brands/fore-seeklogo.png",
    tagline: "Arabica modern & signature latte lembut",
    accentHex: "#B5D6B2",
    tintBg: "#EFECE4",
    tintBorder: "rgba(217, 225, 194, 0.22)",
    tintBadgeBg: "#1B2E22",
    tintBadgeText: "#D9E1C2",
    signature: "Bumi Latte · Aren Latte",
    rating: "4.9",
  },
  {
    name: "Kopi Kenangan",
    shortName: "Kenangan",
    logo: "/brands/Kopi_Kenangan.svg",
    tagline: "Kopi susu gula aren ikonik favorit harian",
    accentHex: "#E8B67D",
    tintBg: "#F3EDE4",
    tintBorder: "rgba(232, 182, 125, 0.24)",
    tintBadgeBg: "#2E2117",
    tintBadgeText: "#F2CFA3",
    signature: "Kenangan Mantan · Thai Tea",
    rating: "4.8",
  },
  {
    name: "Janji Jiwa",
    shortName: "Janji Jiwa",
    logo: "/brands/Janji_Jiwa_Logo.svg",
    tagline: "Classic kopi & toast hangat dari hati",
    accentHex: "#9BC4EC",
    tintBg: "#ECEFF2",
    tintBorder: "rgba(155, 196, 236, 0.22)",
    tintBadgeBg: "#192533",
    tintBadgeText: "#B9D8F7",
    signature: "Es Kopi Susu · Jiwa Toast",
    rating: "4.8",
  },
  {
    name: "Tomoro Coffee",
    shortName: "Tomoro",
    logo: "/brands/tomoro-coffee-seeklogo.svg",
    tagline: "100% Arabica panggang segar & frappe creamy",
    accentHex: "#F0C571",
    tintBg: "#F4EFE4",
    tintBorder: "rgba(240, 197, 113, 0.24)",
    tintBadgeBg: "#2D2516",
    tintBadgeText: "#F5D99B",
    signature: "Tomoro Aren · Manuka Oat",
    rating: "4.9",
  },
];

export function getBrandTheme(brand: BrandName): BrandTheme {
  return BRANDS.find((b) => b.name === brand) ?? BRANDS[0];
}

export function brandToSlug(brand: BrandName): string {
  return brand.toLowerCase().replace(/\s+/g, "-");
}

export function slugToBrand(slug: string): BrandName | null {
  const normalized = slug.toLowerCase().trim();
  const found = BRANDS.find((b) => brandToSlug(b.name) === normalized);
  return found ? found.name : null;
}

export const DEFAULT_CATEGORIES = [
  "Coffee",
  "Non-Coffee",
  "Frappe",
  "Oatside",
  "1 Liter",
  "Toast",
  "Bake",
  "Food",
  "Snack",
  "Rice & Noodle",
];

/** PNG cutout (background transparan) vs foto studio penuh */
export function isCutoutImage(src: string): boolean {
  return (
    src.startsWith("/images/kopi-kenangan/") ||
    src.startsWith("/images/janji-jiwa/") ||
    src.startsWith("/images/tomoro/")
  );
}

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
    title: "Bumi Latte & Aren",
    subtitle: "Diskon s/d 22% khusus jastip lewat IKYY JASDOR hari ini.",
    ctaLabel: "Lihat Fore",
    brandFilter: "Fore",
    accent: "gold",
    image: "/images/fore/fore-bumi-latte.webp",
  },
  {
    id: "promo-kenangan",
    badge: "BEST SELLER",
    title: "Kenangan Mantan",
    subtitle: "Tanpa antre, biaya jasa cuma Rp1.000 per order.",
    ctaLabel: "Pesan Sekarang",
    brandFilter: "Kopi Kenangan",
    accent: "amber",
    image: "/images/kopi-kenangan/kopi-kenangan-kopi-kenangan-mantan.webp",
  },
  {
    id: "promo-tomoro",
    badge: "ARABICA EDITION",
    title: "Tomoro & Frappe",
    subtitle: "Atur level es, gula, & ukuran cup sesuai seleramu.",
    ctaLabel: "Jelajahi",
    brandFilter: "Tomoro Coffee",
    accent: "emerald",
    image: "/images/tomoro/tomoro-coffee-peach-americano.webp",
  },
  {
    id: "promo-janjijiwa",
    badge: "COMBO SANTAI",
    title: "Janji Jiwa & Toast",
    subtitle: "Kopi hangat dan roti panggang renyah siap temani harimu.",
    ctaLabel: "Lihat Menu",
    brandFilter: "Janji Jiwa",
    accent: "slate",
    image: "/images/janji-jiwa/janji-jiwa-signature-kopi-susu.webp",
  },
];

export const FALLBACK_COFFEE_IMAGE = "/images/fore/fore-bumi-latte.webp";

/** Deterministic subtle rating per product ID for rich visual cards */
export function getProductRating(id: string): string {
  const sum = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tenths = [7, 8, 9, 8, 9, 7, 9, 8];
  return `4.${tenths[sum % tenths.length]}`;
}
