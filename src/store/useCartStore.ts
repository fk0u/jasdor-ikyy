"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, Product, ProductCustomization } from "@/types";
import { calcProductUnitPrices } from "@/lib/format";

interface CartState {
  items: CartItem[];
  lastOutlet: string;
  lastName: string;
  lastWhatsapp: string;
  addItem: (
    product: Product,
    customization: ProductCustomization,
    quantity: number
  ) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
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
    (set) => ({
      items: [],
      lastOutlet: "",
      lastName: "",
      lastWhatsapp: "",

      addItem: (product, customization, quantity) => {
        const cleanCustomization: ProductCustomization = {
          size: customization.size,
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
        lastOutlet: state.lastOutlet,
        lastName: state.lastName,
        lastWhatsapp: state.lastWhatsapp,
      }),
    }
  )
);
