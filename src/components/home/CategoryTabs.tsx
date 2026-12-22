"use client";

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
  counts?: Record<string, number>;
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
  counts,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter kategori menu"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-phi-3 px-phi-3 sm:mx-0 sm:px-0 py-0.5"
    >
      {categories.map((cat) => {
        const isActive = selected === cat;
        const Icon = getCategoryIcon(cat);
        const count = counts?.[cat];
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(cat)}
            className={cn(
              "shrink-0 h-9 rounded-full px-3.5 border inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors whitespace-nowrap",
              isActive
                ? "bg-sage text-canvas border-sage font-semibold"
                : "bg-canvas-elevated text-ink-secondary border-line hover:border-line-strong hover:text-ink"
            )}
          >
            <Icon
              className={cn(
                "h-3.5 w-3.5",
                isActive ? "text-canvas" : "text-ink-tertiary"
              )}
              strokeWidth={2}
            />
            <span>{cat}</span>
            {typeof count === "number" && (
              <span
                className={cn(
                  "font-mono text-[10.5px]",
                  isActive ? "text-canvas/80" : "text-ink-tertiary"
                )}
              >
                ({count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
