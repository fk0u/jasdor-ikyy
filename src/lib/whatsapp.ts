import type { CartItem, CheckoutFormValues, OrderPricing } from "@/types";
import { WHATSAPP_NUMBER } from "./constants";
import { calcDiscountPercent, formatRupiah } from "./format";

const DIVIDER = "━━━━━━━━━━━━━━";

/** Susun ringkasan kustomisasi singkat untuk satu baris item */
function buildInlineSummary(item: CartItem): string {
  const parts: string[] = [];
  if (item.category !== "Food") {
    parts.push(`Cup ${item.customization.size}`);
  } else if (item.customization.size) {
    parts.push(item.customization.size);
  }
  if (item.customization.sugarLevel) {
    parts.push(item.customization.sugarLevel);
  }
  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
}

/**
 * Generator pesan WhatsApp terstruktur & profesional sesuai format IKYY JASDOR.
 */
export function generateWhatsAppMessage(
  items: CartItem[],
  form: CheckoutFormValues,
  pricing: OrderPricing
): string {
  const customerName = form.customerName.trim();
  const outlet = form.outlet.trim();
  const notes = form.notes?.trim();
  const customerWa = form.whatsapp?.trim();

  const summaryItems = items.map(
    (item) => `• ${item.quantity}x ${item.name}${buildInlineSummary(item)}`
  );

  const detailBlocks = items.map((item) => {
    const lines: string[] = [
      `☕ ${item.quantity}x ${item.name}`,
      `🏷️ Brand: ${item.brand}`,
      `📏 Size: ${item.customization.size}`,
    ];

    if (item.customization.temperature) {
      lines.push(`🌡️ Temperature: ${item.customization.temperature}`);
    }
    if (
      item.customization.temperature === "Ice" &&
      item.customization.iceLevel
    ) {
      lines.push(`🧊 Ice: ${item.customization.iceLevel}`);
    }
    if (item.customization.sugarLevel) {
      lines.push(`🍬 Sugar: ${item.customization.sugarLevel}`);
    }

    const lineTotal = item.unitPrice * item.quantity;
    const lineNormal = item.unitNormalPrice * item.quantity;
    lines.push(`💰 Harga: ${formatRupiah(lineTotal)}`);

    if (lineNormal > lineTotal) {
      const savings = lineNormal - lineTotal;
      const pct = calcDiscountPercent(lineNormal, lineTotal);
      lines.push(
        `🏷️ Promo -${pct}%: hemat ${formatRupiah(savings)} (harga normal ${formatRupiah(lineNormal)})`
      );
    }

    return lines.join("\n");
  });

  const paymentLines: string[] = [
    `Subtotal: ${formatRupiah(pricing.subtotal)}`,
  ];

  if (pricing.totalSavings > 0) {
    paymentLines.push(`Harga normal: ${formatRupiah(pricing.normalSubtotal)}`);
    paymentLines.push(
      `🏷️ Total hemat promo: ${formatRupiah(pricing.totalSavings)}`
    );
  }

  paymentLines.push(`Biaya Jasa: ${formatRupiah(pricing.serviceFee)}`);

  if (pricing.deliveryFee > 0) {
    paymentLines.push(`Biaya Delivery: ${formatRupiah(pricing.deliveryFee)}`);
  }
  if (pricing.bagFee > 0) {
    paymentLines.push(`Biaya Tas: ${formatRupiah(pricing.bagFee)}`);
  }

  paymentLines.push(`💳 TOTAL: ${formatRupiah(pricing.grandTotal)}`);

  const headerInfo: string[] = [
    `👤 Nama: ${customerName}`,
    ...(customerWa ? [`📱 WhatsApp: ${customerWa}`] : []),
    `🏪 Outlet: ${outlet}`,
    ...(form.isDelivery
      ? [
          `🛵 Metode: Delivery${form.includeBag ? " + Tas" : ""}`,
        ]
      : [`🛍️ Metode: Ambil Sendiri / COD`]),
    ...(notes ? [`📝 Catatan: ${notes}`] : []),
  ];

  return [
    `Halo Kak Ikyy 👋`,
    `Saya ${customerName} ingin melakukan pemesanan.`,
    DIVIDER,
    `🧾 RINGKASAN PEMESANAN`,
    ...headerInfo,
    `🛒 Pesanan:`,
    ...summaryItems,
    DIVIDER,
    `🛒 DETAIL PESANAN`,
    detailBlocks.join("\n\n"),
    DIVIDER,
    `💵 RINGKASAN PEMBAYARAN`,
    ...paymentLines,
    `Terima kasih, Kak 🙏`,
  ].join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
