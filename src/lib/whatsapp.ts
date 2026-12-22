import type { BrandName, CartItem, CheckoutFormValues, OrderPricing } from "@/types";
import { APP_NAME, WHATSAPP_NUMBER } from "./constants";
import { calcDiscountPercent, formatRupiah } from "./format";

const DIVIDER = "────────────────────";

/** Format waktu lokal WITA (Samarinda) secara ringkas & rapi */
function formatWitaTimestamp(date = new Date()): string {
  try {
    const datePart = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Makassar",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
    const timePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
    return `${datePart}, ${timePart} WITA`;
  } catch {
    return "";
  }
}

/** Buat kode referensi order singkat & konsisten per keranjang (#IKY-DDMM-XXX) */
function buildOrderRef(
  items: CartItem[],
  customerName: string,
  grandTotal: number
): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const seed = `${customerName}|${grandTotal}|${items
    .map((i) => `${i.cartKey}:${i.quantity}`)
    .join(",")}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900;
  }
  const code = String(100 + Math.abs(hash));
  return `#IKY-${dd}${mm}-${code}`;
}

/** Susun detail kustomisasi 1 baris yang langsung terbaca di kasir */
function formatItemSpecs(item: CartItem): string {
  const specs: string[] = [];

  if (item.customization.size) {
    specs.push(
      item.category === "Food"
        ? item.customization.size
        : `Size ${item.customization.size}`
    );
  }
  if (item.customization.temperature) {
    specs.push(item.customization.temperature);
  }
  if (item.customization.temperature === "Ice" && item.customization.iceLevel) {
    specs.push(`Ice ${item.customization.iceLevel}`);
  }
  if (item.customization.sugarLevel) {
    specs.push(`Sugar ${item.customization.sugarLevel}`);
  }

  return specs.join(" · ");
}

/**
 * Generator pesan WhatsApp terstruktur & siap-kasir untuk IKYY JASDOR.
 * Memanfaatkan formatting native WhatsApp (*bold*, _italic_, `mono`, > quote)
 * dan mengelompokkan item per brand agar cepat dibaca tanpa salah racikan.
 */
export function generateWhatsAppMessage(
  items: CartItem[],
  form: CheckoutFormValues,
  pricing: OrderPricing
): string {
  const customerName = form.customerName.trim() || "Pelanggan";
  const outlet = form.outlet.trim() || "-";
  const notes = form.notes?.trim();
  const customerWa = form.whatsapp?.trim();

  const orderRef = buildOrderRef(items, customerName, pricing.grandTotal);
  const timestamp = formatWitaTimestamp();

  // Kelompokkan pesanan per brand agar Kak Ikyy mudah baca di masing-masing kasir
  const grouped = new Map<BrandName, CartItem[]>();
  for (const item of items) {
    const list = grouped.get(item.brand) ?? [];
    list.push(item);
    grouped.set(item.brand, list);
  }

  let runningIndex = 1;
  const brandSections: string[] = [];

  for (const [brand, brandItems] of grouped.entries()) {
    const itemBlocks = brandItems.map((item) => {
      const idx = runningIndex++;
      const specs = formatItemSpecs(item);
      const lineTotal = item.unitPrice * item.quantity;
      const lineNormal = item.unitNormalPrice * item.quantity;
      const hasPromo = lineNormal > lineTotal;

      const priceLine = hasPromo
        ? `   └ \`${formatRupiah(lineTotal)}\` _(hemat ${formatRupiah(lineNormal - lineTotal)} · -${calcDiscountPercent(lineNormal, lineTotal)}%)_`
        : `   └ \`${formatRupiah(lineTotal)}\``;

      return [
        `*${idx}. ${item.quantity}x ${item.name}*`,
        ...(specs ? [`   └ ${specs}`] : []),
        priceLine,
      ].join("\n");
    });

    brandSections.push(
      [`*[ ${brand.toUpperCase()} ]*`, itemBlocks.join("\n\n")].join("\n")
    );
  }

  const methodLabel = form.isDelivery
    ? `Delivery${form.includeBag ? " (+ Tas)" : ""}`
    : "Ambil Sendiri / COD";

  const customerLines: string[] = [
    `• Nama : *${customerName}*`,
    ...(customerWa ? [`• WhatsApp : ${customerWa}`] : []),
    `• Outlet : *${outlet}*`,
    `• Metode : ${methodLabel}`,
    ...(notes ? [`> Catatan: ${notes}`] : []),
  ];

  const paymentLines: string[] = [
    `• Subtotal (${pricing.totalItems} item) : ${formatRupiah(pricing.subtotal)}`,
  ];

  if (pricing.totalSavings > 0) {
    paymentLines.push(
      `• Hemat Promo : -${formatRupiah(pricing.totalSavings)} _(normal ${formatRupiah(pricing.normalSubtotal)})_`
    );
  }

  paymentLines.push(`• Biaya Jasa : ${formatRupiah(pricing.serviceFee)}`);

  if (pricing.deliveryFee > 0) {
    paymentLines.push(`• Delivery : ${formatRupiah(pricing.deliveryFee)}`);
  }
  if (pricing.bagFee > 0) {
    paymentLines.push(`• Tambahan Tas : ${formatRupiah(pricing.bagFee)}`);
  }

  return [
    `*${APP_NAME} — ORDER BARU*`,
    `\`${orderRef}\`${timestamp ? ` · ${timestamp}` : ""}`,
    DIVIDER,
    `*DATA PEMESAN*`,
    ...customerLines,
    DIVIDER,
    `*DAFTAR PESANAN (${pricing.totalItems} ITEM)*`,
    "",
    brandSections.join("\n\n"),
    DIVIDER,
    `*RINCIAN PEMBAYARAN*`,
    ...paymentLines,
    "",
    `*TOTAL ESTIMASI :* \`${formatRupiah(pricing.grandTotal)}\``,
    DIVIDER,
    `_Mohon konfirmasi ketersediaan stok & total akhir ya Kak Ikyy. Terima kasih!_`,
  ].join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
