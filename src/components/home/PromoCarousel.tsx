"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { PROMO_BANNERS, isCutoutImage } from "@/lib/constants";
import { LazyImage } from "@/components/ui/LazyImage";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

interface PromoCarouselProps {
  onSelectBrand: (brand: BrandName | "All") => void;
}

export function PromoCarousel({ onSelectBrand }: PromoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback(
    (nextIndex: number, dir?: number) => {
      const normalized =
        (nextIndex + PROMO_BANNERS.length) % PROMO_BANNERS.length;
      setDirection(dir ?? (normalized >= index ? 1 : -1));
      setIndex(normalized);
    },
    [index]
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      goTo(index + 1, 1);
    }, 5200);
    return () => clearInterval(timer);
  }, [index, isPaused, goTo]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goTo(index + 1, 1);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goTo(index - 1, -1);
    }
  };

  const banner = PROMO_BANNERS[index];

  return (
    <section
      aria-label="Promo unggulan"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative"
    >
      <div className="relative h-[168px] sm:h-[196px] w-full overflow-hidden rounded-[26px] bg-gradient-to-br from-[#F3E2C6] via-[#EBD3AE] to-[#DFBE8C] shadow-card border border-ink/[0.05]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={banner.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -40 : 40 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing select-none p-5 sm:p-7 flex items-center justify-between gap-4"
          >
            {/* Copy Side */}
            <div className="flex flex-col justify-between h-full max-w-[62%] sm:max-w-[58%] z-10">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-obsidian/10 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-espresso">
                  <Sparkles className="h-3 w-3" />
                  {banner.badge}
                </span>
                <h2 className="font-serif text-[21px] sm:text-[28px] font-bold leading-[1.12] text-ink">
                  {banner.title}
                </h2>
                <p className="text-[11.5px] sm:text-[13px] text-ink/75 leading-snug line-clamp-2">
                  {banner.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectBrand(banner.brandFilter ?? "All")}
                className="inline-flex items-center gap-1.5 self-start rounded-full bg-espresso text-cream-50 px-4 py-2 text-[12px] font-semibold shadow-sm hover:bg-obsidian transition-colors"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Circular Hero Cup */}
            <div className="relative h-[132px] w-[132px] sm:h-[158px] sm:w-[158px] shrink-0 -mr-2 sm:mr-2">
              <div className="absolute inset-0 rounded-full bg-white/40 blur-md scale-105" />
              <div className="relative h-full w-full rounded-full overflow-hidden border-[4px] border-white/80 shadow-float bg-cream-50">
                <LazyImage
                  src={banner.image}
                  alt={banner.title}
                  draggable={false}
                  priority={index === 0}
                  className={
                    isCutoutImage(banner.image)
                      ? "object-contain p-2.5"
                      : "object-cover"
                  }
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
          {PROMO_BANNERS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Lihat promo ${idx + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                idx === index
                  ? "w-5 bg-espresso"
                  : "w-1.5 bg-espresso/25 hover:bg-espresso/50"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
