"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CompareBarItem } from "@/components/common/CompareBar";

interface CompareItemsState {
  items: CompareBarItem[];
  addItem: (item: CompareBarItem) => boolean;
  clearItems: () => void;
  removeItem: (id: string) => void;
  setItems: (items: CompareBarItem[]) => void;
}

const MAX_COMPARE_ITEMS = 3;

/**
 * @function useCompareItems
 *
 * @returns {CompareItemsState} - 비교함에 담긴 지역 목록과 변경 액션입니다.
 * @example const { items, addItem } = useCompareItems()
 * @note 페이지 이동 후에도 비교함 상태가 유지되도록 localStorage에 persist합니다.
 * @author 목소연
 */
export const useCompareItems = create<CompareItemsState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const currentItems = get().items;

        if (currentItems.some((currentItem) => currentItem.id === item.id)) {
          return true;
        }

        if (currentItems.length >= MAX_COMPARE_ITEMS) {
          return false;
        }

        set({ items: [...currentItems, item] });
        return true;
      },
      clearItems: () => set({ items: [] }),
      removeItem: (id) =>
        set(({ items }) => ({
          items: items.filter((item) => item.id !== id),
        })),
      setItems: (items) => set({ items: items.slice(0, MAX_COMPARE_ITEMS) }),
    }),
    {
      name: "noroon-compare-items",
    },
  ),
);
