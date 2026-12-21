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
    wrapper: "bg-success/10 border-success/25 text-ink",
    iconBg: "bg-success/20 text-success",
    titleColor: "text-success",
    icon: CheckCircle2,
  },
  warning: {
    wrapper: "bg-roast/10 border-roast/30 text-ink",
    iconBg: "bg-roast/20 text-roast",
    titleColor: "text-roast",
    icon: AlertTriangle,
  },
  info: {
    wrapper: "bg-sage/10 border-sage/25 text-ink",
    iconBg: "bg-sage/20 text-sage",
    titleColor: "text-sage",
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
        "rounded-[18px] border flex items-start gap-3",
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
        <Icon
          className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
          strokeWidth={2.2}
        />
      </span>

      <div className="min-w-0 flex-1">
        {notice.title && (
          <p
            className={cn(
              "font-semibold leading-snug",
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
              "leading-relaxed text-ink-secondary",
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
