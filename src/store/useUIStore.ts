"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BrandName, Product, ToastMessage } from "@/types";

interface UIState {
  preferredBrand: BrandName | "All";
  hasCompletedOnboarding: boolean;
  selectedBrandFilter: BrandName | "All";
  selectedCategory: string;
  searchQuery: string;
  activeProduct: Product | null;
  toasts: ToastMessage[];

  completeOnboarding: (brand: BrandName | "All") => void;
  reopenOnboarding: () => void;
  setBrandFilter: (brand: BrandName | "All") => void;
  setCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  openProductSheet: (product: Product) => void;
  closeProductSheet: () => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      preferredBrand: "All",
      hasCompletedOnboarding: false,
      selectedBrandFilter: "All",
      selectedCategory: "Semua",
      searchQuery: "",
      activeProduct: null,
      toasts: [],

      completeOnboarding: (brand) =>
        set({
          preferredBrand: brand,
          selectedBrandFilter: brand,
          hasCompletedOnboarding: true,
        }),

      reopenOnboarding: () => set({ hasCompletedOnboarding: false }),

      setBrandFilter: (brand) =>
        set({
          selectedBrandFilter: brand,
          selectedCategory: "Semua",
        }),

      setCategory: (category) => set({ selectedCategory: category }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      openProductSheet: (product) => set({ activeProduct: product }),

      closeProductSheet: () => set({ activeProduct: null }),

      addToast: (toast) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-2), { ...toast, id }],
        }));
        setTimeout(() => {
          get().removeToast(id);
        }, 2800);
      },

      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "ikyy-jasdor-prefs-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        preferredBrand: state.preferredBrand,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        selectedBrandFilter: state.preferredBrand,
      }),
    }
  )
);
