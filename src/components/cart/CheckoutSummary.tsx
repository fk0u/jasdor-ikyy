import { Receipt, Tag } from "lucide-react";
import type { OrderPricing } from "@/types";
import { formatRupiah } from "@/lib/format";

interface CheckoutSummaryProps {
  pricing: OrderPricing;
}

/**
 * Ticket-style dark editorial receipt summary inspired by Ref 2 Right.
 */
export function CheckoutSummary({ pricing }: CheckoutSummaryProps) {
  return (
    <div className="rounded-[22px] bg-canvas-subtle border border-line p-5 space-y-3">
      <div className="flex items-center justify-between pb-2.5 border-b border-line">
        <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-ink">
          <Receipt className="h-4 w-4 text-sage" />
          Rincian Pembayaran
        </span>
        <span className="font-mono text-[11px] text-ink-tertiary">
          {pricing.totalItems} item
        </span>
      </div>

      <div className="space-y-2 text-[13px]">
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Subtotal</span>
          <span className="font-mono text-ink font-semibold tabular-nums">
            {formatRupiah(pricing.subtotal)}
          </span>
        </div>

        {pricing.totalSavings > 0 && (
          <>
            <div className="flex items-center justify-between text-ink-tertiary text-[12px]">
              <span>Harga normal</span>
              <span className="font-mono line-through tabular-nums">
                {formatRupiah(pricing.normalSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] bg-sage/12 border border-sage/25 px-3 py-1.5 text-[12px] text-sage font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" />
                Total hemat promo
              </span>
              <span className="font-mono tabular-nums">
                -{formatRupiah(pricing.totalSavings)}
              </span>
            </div>
          </>
        )}

        <div className="flex items-center justify-between text-ink-secondary">
          <span>Biaya Jasa</span>
          <span className="font-mono text-ink font-semibold tabular-nums">
            {formatRupiah(pricing.serviceFee)}
          </span>
        </div>

        {pricing.deliveryFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Delivery</span>
            <span className="font-mono text-ink font-semibold tabular-nums">
              {formatRupiah(pricing.deliveryFee)}
            </span>
          </div>
        )}

        {pricing.bagFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Tas</span>
            <span className="font-mono text-ink font-semibold tabular-nums">
              {formatRupiah(pricing.bagFee)}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3.5 border-t border-dashed border-line-strong flex items-end justify-between">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-tertiary">
            Total Pembayaran
          </p>
          <p className="font-mono text-[26px] font-bold text-ink leading-none mt-1.5 tabular-nums">
            {formatRupiah(pricing.grandTotal)}
          </p>
        </div>
        <span className="rounded-full bg-sage/15 border border-sage/30 text-sage px-3 py-1 font-mono text-[10.5px] font-semibold">
          Siap Kirim
        </span>
      </div>
    </div>
  );
}
