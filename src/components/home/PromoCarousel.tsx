"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { PROMO_BANNERS } from "@/lib/constants";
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
      <div className="relative h-[184px] sm:h-[214px] w-full overflow-hidden rounded-[22px] border border-white/[0.09] bg-obsidian-800 shadow-card">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={banner.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 48 : -48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -48 : 48 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
          >
            {/* Background photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.image}
              alt={banner.title}
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
            />
            {/* Premium dark scrim */}
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950/95 via-obsidian-950/80 to-obsidian-950/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />

            <div className="relative h-full p-5 sm:p-7 flex flex-col justify-between max-w-md">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gold/18 border border-gold/35 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-gold-light">
                  <Sparkles className="h-3 w-3" />
                  {banner.badge}
                </span>
                <h2 className="font-serif text-[22px] sm:text-[28px] font-semibold leading-[1.15] text-ink">
                  {banner.title}
                </h2>
                <p className="text-[12px] sm:text-[13px] text-ink-secondary leading-relaxed line-clamp-2">
                  {banner.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectBrand(banner.brandFilter ?? "All")}
                className="inline-flex items-center gap-1.5 self-start rounded-full bg-gold-gradient text-obsidian-950 px-4 py-1.5 text-[12px] font-semibold shadow-gold-sm hover:brightness-105 transition-all"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Indicators */}
        <div className="absolute bottom-3.5 right-4 z-10 flex items-center gap-1.5">
          {PROMO_BANNERS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Lihat promo ${idx + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                idx === index
                  ? "w-6 bg-gold"
                  : "w-1.5 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
