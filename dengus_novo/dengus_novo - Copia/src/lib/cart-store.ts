"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct } from "@/data/products";
import type { SizeCode } from "@/types/product";

export type CartLine = {
  /** `${slug}:${cor}:${tamanho}` */
  id: string;
  slug: string;
  name: string;
  /** slug da cor */
  color: string;
  colorLabel: string;
  size: SizeCode;
  priceCents: number;
  image: string;
  quantity: number;
  maxStock: number;
};

export type NewCartLine = Omit<CartLine, "id" | "quantity"> & { quantity?: number };

type CartState = {
  lines: CartLine[];
  addLine: (line: NewCartLine) => void;
  setQty: (id: string, quantity: number) => void;
  removeLine: (id: string) => void;
  clear: () => void;
};

export function lineId(slug: string, color: string, size: SizeCode): string {
  return `${slug}:${color}:${size}`;
}

function clampQty(quantity: number, maxStock: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), maxStock));
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addLine: (line) =>
        set((state) => {
          const id = lineId(line.slug, line.color, line.size);
          const add = line.quantity ?? 1;
          const existing = state.lines.find((l) => l.id === id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.id === id
                  ? {
                      ...l,
                      maxStock: line.maxStock,
                      quantity: clampQty(l.quantity + add, line.maxStock),
                    }
                  : l,
              ),
            };
          }
          if (line.maxStock < 1) return state;
          return {
            lines: [...state.lines, { ...line, id, quantity: clampQty(add, line.maxStock) }],
          };
        }),
      setQty: (id, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.id === id ? { ...l, quantity: clampQty(quantity, l.maxStock) } : l,
          ),
        })),
      removeLine: (id) => set((state) => ({ lines: state.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "dengus-cart",
      version: 3,
      // Versão 1 guardava caminhos .png que não existem mais: refaz a foto de cada linha a partir dos produtos.
      // Versão 2 podia ter o tamanho GG, que saiu de linha: descarta linhas com tamanho que não existe mais.
      migrate: (persisted) => {
        const state = persisted as { lines?: CartLine[] };
        const lines = (state.lines ?? []).flatMap((line) => {
          const product = getProduct(line.slug);
          if (!product?.sizes.includes(line.size)) return [];
          const image = product.colors.find((c) => c.slug === line.color)?.image;
          return image ? [{ ...line, image }] : [];
        });
        return { ...state, lines } as CartState;
      },
    },
  ),
);

export const selectCount = (state: CartState) =>
  state.lines.reduce((sum, l) => sum + l.quantity, 0);

export const selectSubtotal = (state: CartState) =>
  state.lines.reduce((sum, l) => sum + l.quantity * l.priceCents, 0);

const noopSubscribe = () => () => {};

/**
 * false no servidor e na hidratação; true depois de montar no cliente.
 * Quem lê a sacola só mostra os valores quando isso for true (evita erro de hidratação).
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
