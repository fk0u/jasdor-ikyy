"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BrandName, Product, ToastMessage } from "@/types";

export type SortOption = "popular" | "price-asc" | "price-desc" | "discount";
export type ActiveTab = "home" | "favorites";

interface UIState {
  preferredBrand: BrandName | "All";
  hasCompletedOnboarding: boolean;
  selectedBrandFilter: BrandName | "All";
  selectedCategory: string;
  searchQuery: string;
  sortBy: SortOption;
  promoOnly: boolean;
  newOnly: boolean;
  favoriteIds: string[];
  activeTab: ActiveTab;
  selectedOutlet: string;
  activeProduct: Product | null;
  isOutletSheetOpen: boolean;
  isFilterSheetOpen: boolean;
  isProfileSheetOpen: boolean;
  isCartModalOpen: boolean;
  toasts: ToastMessage[];

  completeOnboarding: (brand: BrandName | "All") => void;
  reopenOnboarding: () => void;
  setBrandFilter: (brand: BrandName | "All") => void;
  setCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: SortOption) => void;
  setPromoOnly: (val: boolean) => void;
  setNewOnly: (val: boolean) => void;
  resetAdvancedFilters: () => void;
  toggleFavorite: (productId: string) => boolean;
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedOutlet: (outlet: string) => void;
  openProductSheet: (product: Product) => void;
  closeProductSheet: () => void;
  setOutletSheetOpen: (open: boolean) => void;
  setFilterSheetOpen: (open: boolean) => void;
  setProfileSheetOpen: (open: boolean) => void;
  setCartModalOpen: (open: boolean) => void;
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
      sortBy: "popular",
      promoOnly: false,
      newOnly: false,
      favoriteIds: ["fore-bumi-latte", "kk-kenangan-mantan"],
      activeTab: "home",
      selectedOutlet: "Big Mall Samarinda",
      activeProduct: null,
      isOutletSheetOpen: false,
      isFilterSheetOpen: false,
      isProfileSheetOpen: false,
      isCartModalOpen: false,
      toasts: [],

      completeOnboarding: (brand) =>
        set({
          preferredBrand: brand,
          selectedBrandFilter: brand,
          hasCompletedOnboarding: true,
        }),

      reopenOnboarding: () =>
        set({
          hasCompletedOnboarding: false,
          isProfileSheetOpen: false,
        }),

      setBrandFilter: (brand) =>
        set({
          selectedBrandFilter: brand,
          selectedCategory: "Semua",
        }),

      setCategory: (category) => set({ selectedCategory: category }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSortBy: (sortBy) => set({ sortBy }),

      setPromoOnly: (promoOnly) => set({ promoOnly }),

      setNewOnly: (newOnly) => set({ newOnly }),

      resetAdvancedFilters: () =>
        set({
          sortBy: "popular",
          promoOnly: false,
          newOnly: false,
        }),

      toggleFavorite: (productId) => {
        const current = get().favoriteIds;
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [...current, productId];
        set({ favoriteIds: next });
        return !exists;
      },

      setActiveTab: (activeTab) => set({ activeTab }),

      setSelectedOutlet: (selectedOutlet) =>
        set({ selectedOutlet, isOutletSheetOpen: false }),

      openProductSheet: (product) => set({ activeProduct: product }),

      closeProductSheet: () => set({ activeProduct: null }),

      setOutletSheetOpen: (isOutletSheetOpen) => set({ isOutletSheetOpen }),

      setFilterSheetOpen: (isFilterSheetOpen) => set({ isFilterSheetOpen }),

      setProfileSheetOpen: (isProfileSheetOpen) => set({ isProfileSheetOpen }),

      setCartModalOpen: (isCartModalOpen) => set({ isCartModalOpen }),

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
      name: "ikyy-jasdor-prefs-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        preferredBrand: state.preferredBrand,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        selectedBrandFilter: state.preferredBrand,
        favoriteIds: state.favoriteIds,
        selectedOutlet: state.selectedOutlet,
      }),
    }
  )
);
