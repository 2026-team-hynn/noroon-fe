"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CompareBarItem } from "@/components/common/CompareBar";

interface CompareItemsState {
  items: CompareBarItem[];
  hasHydrated: boolean;
  sessionId: string | null;
  addItem: (item: CompareBarItem) => boolean;
  clearItems: () => void;
  removeItem: (id: string) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  setItems: (items: CompareBarItem[]) => void;
  syncSession: (sessionId: string | null) => void;
}

const MAX_COMPARE_ITEMS = 3;

/**
 * @function useCompareItems
 *
 * @returns {CompareItemsState} - 비교함에 담긴 지역 목록과 변경 액션입니다.
 * @example const { items, addItem } = useCompareItems()
 * @note 페이지 이동 후에도 유지하되 저장된 세션 ID가 없거나 바뀌면 비교함을 초기화합니다.
 * @author 목소연
 */
export const useCompareItems = create<CompareItemsState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      sessionId: null,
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
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setItems: (items) => set({ items: items.slice(0, MAX_COMPARE_ITEMS) }),
      syncSession: (sessionId) =>
        set((state) => {
          if (
            sessionId === null ||
            (state.sessionId !== null && state.sessionId !== sessionId)
          ) {
            return { items: [], sessionId };
          }

          return { sessionId };
        }),
    }),
    {
      name: "noroon-compare-items",
      partialize: ({ items, sessionId }) => ({ items, sessionId }),
      skipHydration: true,
    },
  ),
);
