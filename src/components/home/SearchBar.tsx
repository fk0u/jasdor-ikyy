"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onOpenFilter: () => void;
  activeFilterCount?: number;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  onOpenFilter,
  activeFilterCount = 0,
  placeholder = "Cari kopi, matcha, atau toast...",
}: SearchBarProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-ink-tertiary" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Cari menu"
          className="w-full h-12 rounded-full bg-white border border-ink/[0.08] shadow-soft pl-11 pr-10 text-[14px] text-ink placeholder:text-ink-tertiary focus:outline-none focus:border-espresso/50 focus:ring-2 focus:ring-espresso/10 transition-all"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-cream-200 hover:bg-cream-300 flex items-center justify-center text-ink-secondary hover:text-ink transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenFilter}
        aria-label="Buka filter dan urutan"
        className="relative h-12 w-12 rounded-full bg-espresso text-cream-50 shadow-pill flex items-center justify-center shrink-0 hover:bg-espresso-light active:scale-95 transition-all"
      >
        <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={2} />
        {activeFilterCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-gold text-obsidian text-[10.5px] font-bold flex items-center justify-center border-2 border-cream">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  );
}
