"use client";

import { cn } from "@/lib/utils";

interface CategoryTabsProps {
  categories: string[];
  selected: string;
  onChange: (category: string) => void;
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
      className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
    >
      {categories.map((cat) => {
        const isActive = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(cat)}
            className={cn(
              "shrink-0 h-8 px-3.5 rounded-[11px] text-[12px] font-medium transition-all border whitespace-nowrap",
              isActive
                ? "bg-gold/14 text-gold-light border-gold/40"
                : "bg-transparent text-ink-secondary border-white/[0.07] hover:text-ink hover:bg-white/[0.04]"
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
