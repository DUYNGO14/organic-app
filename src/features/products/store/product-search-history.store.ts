import { initialSearchHistory } from "@/fixtures/products/search-discovery.data";
import { mmkvStorage } from "@/utils/mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export function normalizeProductSearch(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function comparisonKey(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLocaleLowerCase("vi-VN");
}

type ProductSearchHistory = {
  recent: string[];
  record: (value: string) => void;
  remove: (value: string) => void;
  clear: () => void;
};

export const useProductSearchHistoryStore = create<ProductSearchHistory>()(
  persist(
    (set) => ({
      recent: initialSearchHistory,
      record: (value) => {
        const query = normalizeProductSearch(value);
        if(!query) return;
        const key = comparisonKey(query);
        set(({ recent }) => ({
          recent: [query, ...recent.filter((term) => comparisonKey(term) !== key)].slice(0, 5),
        }));
      },
      remove: (value) => set(({ recent }) => ({
        recent: recent.filter((term) => term !== value),
      })),
      clear: () => set({ recent: [] }),
    }),
    {
      name: "product-search-history",
      storage: createJSONStorage(() => mmkvStorage),
      partialize: ({ recent }) => ({ recent }),
    },
  ),
);
