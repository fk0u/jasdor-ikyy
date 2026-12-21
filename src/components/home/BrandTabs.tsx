"use client";

import { motion } from "framer-motion";
import { BRANDS } from "@/lib/constants";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

interface BrandTabsProps {
  selected: BrandName | "All";
  onChange: (brand: BrandName | "All") => void;
}

const tabs: { value: BrandName | "All"; label: string; dot?: string }[] = [
  { value: "All", label: "Semua Brand" },
  ...BRANDS.map((b) => ({
    value: b.name,
    label: b.name,
    dot: b.accentHex,
  })),
];

export function BrandTabs({ selected, onChange }: BrandTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter brand kopi"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
    >
      {tabs.map((tab) => {
        const isActive = selected === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative shrink-0 h-10 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-2 border",
              isActive
                ? "text-cream-50 border-transparent"
                : "text-ink-secondary border-ink/[0.08] bg-white hover:text-ink hover:border-ink/20 shadow-sm"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="activeBrandPill"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-full bg-obsidian shadow-soft"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {tab.dot && !isActive && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: tab.dot }}
                />
              )}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
