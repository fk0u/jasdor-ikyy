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

export function CategoryTabs({
  categories,
  selected,
  onChange,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter kategori menu"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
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
              "relative shrink-0 h-9 rounded-full px-3.5 border inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors whitespace-nowrap",
              isActive
                ? "text-ink border-sage/50"
                : "bg-canvas-elevated/60 text-ink-secondary border-line hover:border-line-strong hover:text-ink"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryChip"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage/15 border border-sage/40"
              />
            )}
            <Icon
              className={cn(
                "relative z-10 h-3.5 w-3.5",
                isActive ? "text-sage" : "text-ink-tertiary"
              )}
              strokeWidth={2}
            />
            <span className="relative z-10">{cat}</span>
          </button>
        );
      })}
    </div>
  );
}
