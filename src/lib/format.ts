import type { CartItem, OrderPricing, Product, SizeOption } from "@/types";
import {
  BAG_FEE,
  DEFAULT_LARGE_PRICE_DELTA,
  DELIVERY_FEE,
  SERVICE_FEE,
} from "./constants";

/** Format angka ke Rupiah tanpa spasi, contoh: Rp27.000 */
export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
  return `Rp${formatted}`;
}

/** Hitung persentase diskon (dibulatkan ke integer terdekat) */
export function calcDiscountPercent(
  normalPrice: number,
  promoPrice?: number
): number {
  if (!promoPrice || promoPrice >= normalPrice || normalPrice <= 0) return 0;
  return Math.round(((normalPrice - promoPrice) / normalPrice) * 100);
}

/** Hitung harga normal & harga efektif berdasarkan size */
export function calcProductUnitPrices(
  product: Pick<Product, "basePrice" | "promoPrice" | "largePriceDelta">,
  size: SizeOption
): { normalPrice: number; effectivePrice: number; hasPromo: boolean } {
  const delta =
    size === "Large" ? (product.largePriceDelta ?? DEFAULT_LARGE_PRICE_DELTA) : 0;
  const normalPrice = product.basePrice + delta;
  const hasPromo =
    typeof product.promoPrice === "number" &&
    product.promoPrice > 0 &&
    product.promoPrice < product.basePrice;
  const effectivePrice = hasPromo
    ? (product.promoPrice as number) + delta
    : normalPrice;

  return { normalPrice, effectivePrice, hasPromo };
}

/** Hitung ringkasan pembayaran seluruh keranjang */
export function calcOrderPricing(
  items: CartItem[],
  options: { isDelivery: boolean; includeBag: boolean }
): OrderPricing {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const normalSubtotal = items.reduce(
    (sum, item) => sum + item.unitNormalPrice * item.quantity,
    0
  );
  const totalSavings = Math.max(0, normalSubtotal - subtotal);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const serviceFee = totalItems > 0 ? SERVICE_FEE : 0;
  const deliveryFee = totalItems > 0 && options.isDelivery ? DELIVERY_FEE : 0;
  const bagFee =
    totalItems > 0 && options.isDelivery && options.includeBag ? BAG_FEE : 0;

  return {
    subtotal,
    normalSubtotal,
    totalSavings,
    serviceFee,
    deliveryFee,
    bagFee,
    grandTotal: subtotal + serviceFee + deliveryFee + bagFee,
    totalItems,
  };
}
