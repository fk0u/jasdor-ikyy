"use client";

import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Cari kopi, matcha, atau toast...",
}: SearchBarProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-ink-tertiary" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Cari menu"
        className="w-full h-12 rounded-[16px] bg-obsidian-800/85 border border-white/[0.08] pl-11 pr-10 text-[14px] sm:text-[15px] text-ink placeholder:text-ink-tertiary focus:outline-none focus:border-gold/55 focus:ring-2 focus:ring-gold/15 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus pencarian"
          className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-ink-secondary hover:text-ink transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
