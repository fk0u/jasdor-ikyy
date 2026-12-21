"use client";

import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { BrandNotice, NoticeVariant } from "@/types";
import { cn } from "@/lib/utils";

const variantStyles: Record<
  NoticeVariant,
  {
    wrapper: string;
    iconBg: string;
    titleColor: string;
    icon: typeof Info;
  }
> = {
  success: {
    wrapper: "bg-[#EAF6EE] border-[#BFE2CA] text-[#174D2C]",
    iconBg: "bg-[#16A34A] text-white",
    titleColor: "text-[#14532D]",
    icon: CheckCircle2,
  },
  warning: {
    wrapper: "bg-[#FEF3DD] border-[#F0D395] text-[#66410A]",
    iconBg: "bg-[#D97706] text-white",
    titleColor: "text-[#78350F]",
    icon: AlertTriangle,
  },
  info: {
    wrapper: "bg-[#EAF1FA] border-[#C5D9F0] text-[#1E3A5F]",
    iconBg: "bg-[#2563EB] text-white",
    titleColor: "text-[#1E3A5F]",
    icon: Info,
  },
};

interface BrandNoticeBannerProps {
  notice: BrandNotice;
  compact?: boolean;
  className?: string;
}

export function BrandNoticeBanner({
  notice,
  compact = false,
  className,
}: BrandNoticeBannerProps) {
  if (!notice.isActive || (!notice.title.trim() && !notice.message.trim())) {
    return null;
  }

  const style = variantStyles[notice.variant] ?? variantStyles.info;
  const Icon = style.icon;

  return (
    <div
      role="status"
      className={cn(
        "rounded-[20px] border flex items-start gap-3 shadow-sm",
        compact ? "p-3" : "p-3.5 sm:p-4",
        style.wrapper,
        className
      )}
    >
      <span
        className={cn(
          "rounded-full flex items-center justify-center shrink-0 mt-0.5",
          compact ? "h-7 w-7" : "h-8 w-8",
          style.iconBg
        )}
      >
        <Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2.4} />
      </span>

      <div className="min-w-0 flex-1">
        {notice.title && (
          <p
            className={cn(
              "font-bold leading-snug",
              compact ? "text-[12px]" : "text-[13.5px]",
              style.titleColor
            )}
          >
            {notice.title}
          </p>
        )}
        {notice.message && (
          <p
            className={cn(
              "leading-relaxed opacity-90",
              compact ? "text-[11.5px] mt-0.5" : "text-[12.5px] mt-0.5"
            )}
          >
            {notice.message}
          </p>
        )}
      </div>
    </div>
  );
}
