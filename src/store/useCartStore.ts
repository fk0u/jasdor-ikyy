"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, Product, ProductCustomization } from "@/types";
import { calcProductUnitPrices } from "@/lib/format";

export interface RecentOrder {
  id: string;
  createdAt: string;
  outlet: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

interface CartState {
  items: CartItem[];
  recentOrders: RecentOrder[];
  lastOutlet: string;
  lastName: string;
  lastWhatsapp: string;
  addItem: (
    product: Product,
    customization: ProductCustomization,
    quantity: number
  ) => void;
  quickAddProduct: (product: Product) => void;
  decrementProduct: (productId: string) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
  saveRecentOrder: (outlet: string) => void;
  reorderRecent: (orderId: string) => boolean;
  setLastCustomer: (info: {
    name?: string;
    outlet?: string;
    whatsapp?: string;
  }) => void;
}

function buildCartKey(productId: string, c: ProductCustomization): string {
  return [
    productId,
    c.size,
    c.temperature ?? "na",
    c.temperature === "Ice" ? (c.iceLevel ?? "Normal") : "na",
    c.sugarLevel ?? "na",
  ].join("__");
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      recentOrders: [],
      lastOutlet: "",
      lastName: "",
      lastWhatsapp: "",

      addItem: (product, customization, quantity) => {
        const enforcedSize =
          product.brand === "Tomoro Coffee" ? "Regular" : customization.size;
        const cleanCustomization: ProductCustomization = {
          size: enforcedSize,
          temperature: product.hasTemperature
            ? customization.temperature
            : undefined,
          iceLevel:
            product.hasTemperature && customization.temperature === "Ice"
              ? (customization.iceLevel ?? "Normal")
              : undefined,
          sugarLevel:
            product.hasSugarLevel === false
              ? undefined
              : customization.sugarLevel,
        };

        const cartKey = buildCartKey(product.id, cleanCustomization);
        const { normalPrice, effectivePrice, hasPromo } = calcProductUnitPrices(
          product,
          cleanCustomization.size
        );

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.cartKey === cartKey
          );

          if (existingIndex >= 0) {
            const next = [...state.items];
            next[existingIndex] = {
              ...next[existingIndex],
              quantity: Math.min(99, next[existingIndex].quantity + quantity),
            };
            return { items: next };
          }

          const newItem: CartItem = {
            cartKey,
            productId: product.id,
            brand: product.brand,
            name: product.name,
            image: product.image,
            category: product.category,
            customization: cleanCustomization,
            quantity: Math.max(1, Math.min(99, quantity)),
            unitNormalPrice: normalPrice,
            unitPrice: effectivePrice,
            hasPromo,
          };

          return { items: [...state.items, newItem] };
        });
      },

      quickAddProduct: (product) => {
        const defaultCustomization: ProductCustomization = {
          size: product.availableSizes[0] ?? "Regular",
          temperature: product.hasTemperature ? "Ice" : undefined,
          iceLevel: product.hasTemperature ? "Normal" : undefined,
          sugarLevel: product.hasSugarLevel === false ? undefined : "Normal",
        };
        get().addItem(product, defaultCustomization, 1);
      },

      decrementProduct: (productId) => {
        set((state) => {
          // Decrement the last matching cart entry for this product
          const idx = [...state.items]
            .reverse()
            .findIndex((i) => i.productId === productId);
          if (idx === -1) return state;
          const actualIdx = state.items.length - 1 - idx;
          const target = state.items[actualIdx];
          if (target.quantity <= 1) {
            return {
              items: state.items.filter((_, i) => i !== actualIdx),
            };
          }
          const next = [...state.items];
          next[actualIdx] = { ...target, quantity: target.quantity - 1 };
          return { items: next };
        });
      },

      updateQuantity: (cartKey, delta) => {
        set((state) => ({
          items: state.items
            .map((item) =>
              item.cartKey === cartKey
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        }));
      },

      removeItem: (cartKey) => {
        set((state) => ({
          items: state.items.filter((item) => item.cartKey !== cartKey),
        }));
      },

      clearCart: () => set({ items: [] }),

      saveRecentOrder: (outlet) => {
        const currentItems = get().items;
        if (currentItems.length === 0) return;
        const totalItems = currentItems.reduce((s, i) => s + i.quantity, 0);
        const subtotal = currentItems.reduce(
          (s, i) => s + i.unitPrice * i.quantity,
          0
        );
        const snapshot: RecentOrder = {
          id: `ord-${Date.now()}`,
          createdAt: new Date().toISOString(),
          outlet,
          items: currentItems.map((i) => ({ ...i })),
          totalItems,
          subtotal,
        };
        set((state) => ({
          recentOrders: [snapshot, ...state.recentOrders].slice(0, 3),
        }));
      },

      reorderRecent: (orderId) => {
        const found = get().recentOrders.find((o) => o.id === orderId);
        if (!found || found.items.length === 0) return false;
        set((state) => {
          const merged = [...state.items];
          for (const item of found.items) {
            const idx = merged.findIndex((m) => m.cartKey === item.cartKey);
            if (idx >= 0) {
              merged[idx] = {
                ...merged[idx],
                quantity: Math.min(99, merged[idx].quantity + item.quantity),
              };
            } else {
              merged.push({ ...item });
            }
          }
          return { items: merged };
        });
        return true;
      },

      setLastCustomer: ({ name, outlet, whatsapp }) =>
        set((state) => ({
          lastName: name ?? state.lastName,
          lastOutlet: outlet ?? state.lastOutlet,
          lastWhatsapp: whatsapp ?? state.lastWhatsapp,
        })),
    }),
    {
      name: "ikyy-jasdor-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        recentOrders: state.recentOrders,
        lastOutlet: state.lastOutlet,
        lastName: state.lastName,
        lastWhatsapp: state.lastWhatsapp,
      }),
    }
  )
);
