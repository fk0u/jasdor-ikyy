"use client";

import { motion } from "framer-motion";
import { LayoutGrid } from "lucide-react";
import { BRANDS } from "@/lib/constants";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

interface BrandTabsProps {
  selected: BrandName | "All";
  onChange: (brand: BrandName | "All") => void;
}

export function BrandTabs({ selected, onChange }: BrandTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter brand kopi"
      className="flex items-center gap-phi-2 overflow-x-auto no-scrollbar -mx-phi-3 px-phi-3 sm:mx-0 sm:px-0 py-phi-1"
    >
      {/* All Brands Pill */}
      <button
        type="button"
        role="tab"
        aria-selected={selected === "All"}
        onClick={() => onChange("All")}
        className={cn(
          "relative shrink-0 h-11 px-phi-3 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap inline-flex items-center gap-phi-1 border",
          selected === "All"
            ? "text-canvas font-semibold border-transparent"
            : "text-ink-secondary border-line bg-canvas-elevated hover:text-ink hover:border-line-strong"
        )}
      >
        {selected === "All" && (
          <motion.span
            layoutId="activeBrandPill"
            transition={{ type: "spring", stiffness: 440, damping: 32 }}
            className="absolute inset-0 rounded-full bg-sage shadow-pill"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-phi-1">
          <LayoutGrid className="h-3.5 w-3.5" />
          Semua Brand
        </span>
      </button>

      {/* Individual Brand Pills with Official Logos */}
      {BRANDS.map((brand) => {
        const isActive = selected === brand.name;
        return (
          <button
            key={brand.name}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(brand.name)}
            className={cn(
              "relative shrink-0 h-11 pl-2 pr-phi-2 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap inline-flex items-center gap-phi-1 border",
              isActive
                ? "text-canvas font-semibold border-transparent"
                : "text-ink-secondary border-line bg-canvas-elevated hover:text-ink hover:border-line-strong"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="activeBrandPill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage shadow-pill"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              <BrandLogo brand={brand.name} size="sm" />
              <span>{brand.shortName}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
