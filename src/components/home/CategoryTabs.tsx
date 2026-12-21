"use client";

import { motion } from "framer-motion";
import {
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  LayoutGrid,
  Leaf,
  Milk,
  Sandwich,
  Snowflake,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryTabsProps {
  categories: string[];
  selected: string;
  onChange: (category: string) => void;
}

function getCategoryIcon(cat: string) {
  const lower = cat.toLowerCase();
  if (lower === "semua") return LayoutGrid;
  if (lower.includes("non-coffee")) return Leaf;
  if (lower.includes("oatside")) return Milk;
  if (lower.includes("1 liter")) return Milk;
  if (lower.includes("coffee")) return Coffee;
  if (lower.includes("frappe")) return Snowflake;
  if (lower.includes("toast")) return Sandwich;
  if (lower.includes("bake")) return Croissant;
  if (lower.includes("snack")) return Cookie;
  if (lower.includes("rice") || lower.includes("noodle")) return Utensils;
  if (lower.includes("food")) return Croissant;
  return CupSoda;
}

/**
 * Brewly-inspired visual vertical icon tiles for category filtering.
 */
export function CategoryTabs({
  categories,
  selected,
  onChange,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter kategori menu"
      className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-1"
    >
      {categories.map((cat) => {
        const isActive = selected === cat;
        const Icon = getCategoryIcon(cat);
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(cat)}
            className={cn(
              "relative shrink-0 min-w-[74px] rounded-[20px] px-3 py-2.5 border flex flex-col items-center gap-1.5 transition-all",
              isActive
                ? "text-cream-50 border-transparent shadow-pill"
                : "bg-white text-ink-secondary border-ink/[0.07] hover:border-espresso/30 hover:text-ink shadow-sm"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryTile"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-[20px] bg-espresso"
              />
            )}
            <span
              className={cn(
                "relative z-10 h-9 w-9 rounded-full flex items-center justify-center transition-colors",
                isActive ? "bg-white/15 text-gold-light" : "bg-cream-200 text-roast"
              )}
            >
              <Icon className="h-4.5 w-4.5" strokeWidth={2} />
            </span>
            <span className="relative z-10 text-[11px] font-semibold leading-none whitespace-nowrap">
              {cat}
            </span>
          </button>
        );
      })}
    </div>
  );
}
