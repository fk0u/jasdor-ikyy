"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowUpRight, Pause, Play, Plus, Star } from "lucide-react";
import { PROMO_BANNERS, isCutoutImage } from "@/lib/constants";
import { LazyImage } from "@/components/ui/LazyImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

interface PromoCarouselProps {
  onSelectBrand: (brand: BrandName | "All") => void;
}

const INTENSITY_SEGMENTS = [4, 5, 3, 4];
const SLIDE_DURATION_MS = 5600;

export function PromoCarousel({ onSelectBrand }: PromoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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
    if (isPaused || isHovered) return;
    const timer = setInterval(() => {
      goTo(index + 1, 1);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [index, isPaused, isHovered, goTo]);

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
  const levelCount = INTENSITY_SEGMENTS[index % INTENSITY_SEGMENTS.length];
  const editionStr = `0${index + 1} / 0${PROMO_BANNERS.length}`;

  return (
    <section
      aria-label="Kurasi promo unggulan"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative"
    >
      {/* Editorial Roastery Hero Card — intentionally dark photographic centerpiece */}
      <div className="relative min-h-[272px] sm:min-h-[316px] w-full overflow-hidden rounded-[26px] bg-[#111411] text-[#F5F4EE] border border-line-strong shadow-float">
        {/* Moody Roastery Backdrop + Diagonal Sunlight Beams */}
        <div className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=80"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 roastery-shadows opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0B] via-[#0B0D0B]/82 to-[#0B0D0B]/35" />
        </div>

        {/* Top Editorial Masthead Strip */}
        <div className="relative z-10 px-phi-3 sm:px-phi-4 pt-phi-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9E1C2]/90">
            IKYY&apos;S CURATION · EDITION {editionStr}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] text-[#A1A79B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9E1C2]" />
            Freshly Ordered Daily
          </span>
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={banner.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.14}
            onDragEnd={handleDragEnd}
            className="relative z-10 cursor-grab active:cursor-grabbing select-none px-phi-3 sm:px-phi-4 py-phi-3 flex flex-col md:flex-row md:items-center justify-between gap-phi-3"
          >
            {/* Left Editorial Copy */}
            <div className="flex flex-col justify-between max-w-md space-y-phi-3">
              <div className="space-y-phi-2">
                <div className="flex flex-wrap items-center gap-phi-1 text-[11.5px] font-medium text-[#A1A79B]">
                  {banner.brandFilter && banner.brandFilter !== "All" && (
                    <BrandLogo brand={banner.brandFilter} size="xs" />
                  )}
                  <span className="inline-flex items-center gap-1 text-[#E0A458] font-mono font-semibold">
                    <Star className="h-3 w-3 fill-[#E0A458] text-[#E0A458]" />
                    4.9
                  </span>
                  <span className="text-white/25">·</span>
                  <span className="font-mono uppercase tracking-[0.12em] text-[#D9E1C2] text-[10px]">
                    {banner.badge}
                  </span>
                </div>

                <h2 className="text-[30px] sm:text-[42px] font-bold leading-[1.03] tracking-[-0.035em] text-[#F5F4EE]">
                  {banner.title}
                </h2>

                <p className="text-[13px] sm:text-[14px] text-[#B8BEB2] leading-relaxed max-w-sm">
                  {banner.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectBrand(banner.brandFilter ?? "All")}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9E1C2] text-[#0D0F0D] px-5 py-2.5 text-[13px] font-semibold hover:bg-[#E6EDD3] transition-colors"
                >
                  <span>{banner.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
              </div>
            </div>

            {/* Right Floating Product Spotlight Card */}
            <div
              onClick={() => onSelectBrand(banner.brandFilter ?? "All")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectBrand(banner.brandFilter ?? "All");
                }
              }}
              className="hidden sm:flex flex-col w-[240px] lg:w-[264px] shrink-0 rounded-[21px] overflow-hidden border border-white/15 bg-stage shadow-float cursor-pointer hover:-translate-y-0.5 transition-transform"
            >
              <div className="relative h-[156px] w-full flex items-center justify-center p-4">
                <div className="absolute left-phi-2 top-phi-2 flex flex-col items-center gap-1 rounded-full bg-[#0D0F0D]/85 px-1.5 py-2">
                  {Array.from({ length: 5 }).map((_, seg) => (
                    <span
                      key={seg}
                      className={cn(
                        "h-2 w-1 rounded-full",
                        seg < levelCount ? "bg-[#D9E1C2]" : "bg-white/20"
                      )}
                    />
                  ))}
                </div>

                <div className="relative h-[126px] w-[126px]">
                  <LazyImage
                    src={banner.image}
                    alt={banner.title}
                    draggable={false}
                    priority={index === 0}
                    className={
                      isCutoutImage(banner.image)
                        ? "object-contain drop-shadow-[0_14px_20px_rgba(13,15,13,0.22)]"
                        : "object-cover rounded-[16px]"
                    }
                  />
                </div>
              </div>

              <div className="bg-[#0D0F0D]/95 px-3.5 py-3 flex items-center justify-between gap-2 border-t border-white/10">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#F5F4EE] truncate">
                    {banner.brandFilter ?? "Signature"}
                  </p>
                  <p className="font-mono text-[10px] text-[#D9E1C2]">
                    Tap untuk lihat menu
                  </p>
                </div>
                <span className="h-8 w-8 rounded-full bg-[#F5F4EE] text-[#0D0F0D] flex items-center justify-center shrink-0">
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls: Animated Progress Indicators + Pause/Play Button */}
        <div className="relative z-10 px-phi-3 sm:px-phi-4 pb-phi-3 flex items-center justify-between gap-phi-2">
          <div className="flex items-center gap-2">
            {PROMO_BANNERS.map((item, idx) => {
              const isActive = idx === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Lihat promo ${idx + 1}`}
                  className={cn(
                    "relative h-1.5 rounded-full overflow-hidden transition-all duration-200",
                    isActive
                      ? "w-10 bg-white/25"
                      : "w-2 bg-white/25 hover:bg-white/45"
                  )}
                >
                  {isActive && (
                    <motion.span
                      key={`${banner.id}-${isPaused || isHovered ? "p" : "r"}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isPaused || isHovered ? 0.35 : 1 }}
                      transition={{
                        duration:
                          isPaused || isHovered ? 0.2 : SLIDE_DURATION_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute inset-0 origin-left bg-[#D9E1C2]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? "Putar slide promo" : "Jeda slide promo"}
            className="h-7 w-7 rounded-full bg-white/12 border border-white/15 flex items-center justify-center text-[#F5F4EE] hover:bg-white/20 transition-colors"
          >
            {isPaused ? (
              <Play className="h-3 w-3 fill-current" />
            ) : (
              <Pause className="h-3 w-3 fill-current" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
