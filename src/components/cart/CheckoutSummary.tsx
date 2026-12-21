import { Receipt, Tag } from "lucide-react";
import type { OrderPricing } from "@/types";
import { formatRupiah } from "@/lib/format";

interface CheckoutSummaryProps {
  pricing: OrderPricing;
}

/**
 * Contrasting crisp white receipt card nested inside the curved obsidian cart panel
 * (inspired directly by Reference Image 3 left).
 */
export function CheckoutSummary({ pricing }: CheckoutSummaryProps) {
  return (
    <div className="rounded-[26px] bg-white text-ink p-5 shadow-float space-y-3">
      <div className="flex items-center justify-between pb-2.5 border-b border-ink/[0.07]">
        <span className="inline-flex items-center gap-2 text-[13px] font-bold text-ink">
          <Receipt className="h-4 w-4 text-espresso" />
          Rincian Pembayaran
        </span>
        <span className="text-[11px] font-semibold text-ink-tertiary">
          {pricing.totalItems} item
        </span>
      </div>

      <div className="space-y-2 text-[13px]">
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Subtotal</span>
          <span className="text-ink font-semibold tabular-nums">
            {formatRupiah(pricing.subtotal)}
          </span>
        </div>

        {pricing.totalSavings > 0 && (
          <>
            <div className="flex items-center justify-between text-ink-tertiary text-[12px]">
              <span>Harga normal</span>
              <span className="line-through tabular-nums">
                {formatRupiah(pricing.normalSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] bg-success-soft px-3 py-1.5 text-[12px] text-success font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" />
                Total hemat promo
              </span>
              <span className="tabular-nums">
                -{formatRupiah(pricing.totalSavings)}
              </span>
            </div>
          </>
        )}

        <div className="flex items-center justify-between text-ink-secondary">
          <span>Biaya Jasa</span>
          <span className="text-ink font-semibold tabular-nums">
            {formatRupiah(pricing.serviceFee)}
          </span>
        </div>

        {pricing.deliveryFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Delivery</span>
            <span className="text-ink font-semibold tabular-nums">
              {formatRupiah(pricing.deliveryFee)}
            </span>
          </div>
        )}

        {pricing.bagFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Tas</span>
            <span className="text-ink font-semibold tabular-nums">
              {formatRupiah(pricing.bagFee)}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-dashed border-ink/[0.14] flex items-end justify-between">
        <div>
          <p className="text-[11.5px] font-medium text-ink-tertiary">
            Total Pembayaran
          </p>
          <p className="text-[28px] font-extrabold text-obsidian leading-none mt-1 tabular-nums">
            {formatRupiah(pricing.grandTotal)}
          </p>
        </div>
        <span className="rounded-full bg-espresso-soft text-espresso px-3 py-1 text-[11px] font-bold">
          Siap Kirim
        </span>
      </div>
    </div>
  );
}
