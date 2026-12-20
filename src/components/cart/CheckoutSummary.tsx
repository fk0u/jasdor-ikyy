import { Receipt, Tag } from "lucide-react";
import type { OrderPricing } from "@/types";
import { formatRupiah } from "@/lib/format";

interface CheckoutSummaryProps {
  pricing: OrderPricing;
}

export function CheckoutSummary({ pricing }: CheckoutSummaryProps) {
  return (
    <div className="rounded-[20px] bg-obsidian-800/85 border border-white/[0.08] p-5 space-y-3.5">
      <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
        <Receipt className="h-4.5 w-4.5 text-gold-light" />
        <h2 className="text-[15px] font-semibold text-ink">
          Ringkasan Pembayaran
        </h2>
      </div>

      <div className="space-y-2.5 text-[13.5px]">
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Subtotal ({pricing.totalItems} item)</span>
          <span className="text-ink font-medium tabular-nums">
            {formatRupiah(pricing.subtotal)}
          </span>
        </div>

        {pricing.totalSavings > 0 && (
          <>
            <div className="flex items-center justify-between text-ink-tertiary text-[12.5px]">
              <span>Harga normal</span>
              <span className="line-through tabular-nums">
                {formatRupiah(pricing.normalSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] bg-success-bg border border-success/20 px-3 py-2 text-[12.5px] text-success">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Tag className="h-3.5 w-3.5" />
                Total hemat promo
              </span>
              <span className="font-semibold tabular-nums">
                -{formatRupiah(pricing.totalSavings)}
              </span>
            </div>
          </>
        )}

        <div className="flex items-center justify-between text-ink-secondary">
          <span>Biaya Jasa</span>
          <span className="text-ink font-medium tabular-nums">
            {formatRupiah(pricing.serviceFee)}
          </span>
        </div>

        {pricing.deliveryFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Delivery</span>
            <span className="text-ink font-medium tabular-nums">
              {formatRupiah(pricing.deliveryFee)}
            </span>
          </div>
        )}

        {pricing.bagFee > 0 && (
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Biaya Tas</span>
            <span className="text-ink font-medium tabular-nums">
              {formatRupiah(pricing.bagFee)}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3.5 border-t border-white/[0.09] flex items-center justify-between">
        <span className="text-[14px] font-semibold text-ink">
          Total Pembayaran
        </span>
        <span className="text-[22px] font-bold gold-text tabular-nums">
          {formatRupiah(pricing.grandTotal)}
        </span>
      </div>
    </div>
  );
}
