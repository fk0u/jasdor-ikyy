export type BrandName =
  | "Kopi Kenangan"
  | "Janji Jiwa"
  | "Tomoro Coffee"
  | "Fore";

export type SizeOption = "Regular" | "Large";
export type TemperatureOption = "Ice" | "Hot";
export type IceLevelOption = "Less" | "Normal" | "Extra";
export type SugarLevelOption =
  | "No Sugar"
  | "Less Sugar"
  | "Normal"
  | "Extra";

export interface Product {
  id: string;
  brand: BrandName;
  category: string;
  name: string;
  description?: string;
  image: string;
  basePrice: number; // harga normal (Regular)
  promoPrice?: number; // harga jual promo (Regular)
  largePriceDelta?: number; // tambahan harga untuk size Large (default 5000)
  isActive: boolean;
  isNew?: boolean;
  availableSizes: SizeOption[];
  hasTemperature: boolean;
  hasSugarLevel?: boolean; // default true untuk minuman, false untuk makanan
  sortOrder?: number;
}

export interface ProductCustomization {
  size: SizeOption;
  temperature?: TemperatureOption;
  iceLevel?: IceLevelOption;
  sugarLevel?: SugarLevelOption;
}

export interface CartItem {
  cartKey: string; // deterministic key based on product + customization
  productId: string;
  brand: BrandName;
  name: string;
  image: string;
  category: string;
  customization: ProductCustomization;
  quantity: number;
  unitNormalPrice: number;
  unitPrice: number; // effective unit price (promo if available else normal)
  hasPromo: boolean;
}

export interface CheckoutFormValues {
  customerName: string;
  whatsapp?: string;
  outlet: string;
  notes?: string;
  isDelivery: boolean;
  includeBag: boolean;
}

export interface OrderPricing {
  subtotal: number;
  normalSubtotal: number;
  totalSavings: number;
  serviceFee: number;
  deliveryFee: number;
  bagFee: number;
  grandTotal: number;
  totalItems: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "gold";
}

export interface PromoBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  brandFilter?: BrandName | "All";
  accent: "gold" | "emerald" | "amber" | "slate";
  image: string;
}

export type NoticeVariant = "info" | "success" | "warning";

export interface BrandNotice {
  brand: BrandName;
  title: string;
  message: string;
  variant: NoticeVariant;
  isActive: boolean;
  updatedAt?: string;
}

export type QueueLevel = "normal" | "busy" | "crowded";

export interface QueueStatus {
  isActive: boolean;
  level: QueueLevel;
  queueCount: number;
  estimatedMinutes: number;
  note: string;
  updatedAt: string;
}

export interface OutletItem {
  id: string;
  brand: BrandName;
  name: string;
  address: string;
  city: string;
  lat: number | null;
  lng: number | null;
  source: "scraped" | "curated";
}

export interface ScrapedMenuItem {
  id: string;
  brand: BrandName;
  name: string;
  category: string;
  description?: string;
  image?: string;
}

export interface ScrapeBrandStatus {
  brand: BrandName;
  status: "ok" | "no_data_found" | "error";
  outletCount: number;
  menuCount: number;
  outletUrl?: string;
  menuUrl?: string;
  note?: string;
  scrapedAt: string;
}

export interface OutletsStoreData {
  updatedAt: string;
  sources: ScrapeBrandStatus[];
  outlets: OutletItem[];
  menus: ScrapedMenuItem[];
}
