import { create } from "zustand";
import { Neighborhood } from "@/constants/mockNeighborhoods";

interface MapStore {
  selectedNeighborhood: Neighborhood | null;
  isBottomSheetOpen: boolean;

  openBottomSheet: (
    neighborhood: Neighborhood
  ) => void;

  closeBottomSheet: () => void;
}

export const useMapStore =
  create<MapStore>((set) => ({
    selectedNeighborhood: null,
    isBottomSheetOpen: false,

    openBottomSheet: (neighborhood) =>
      set({
        selectedNeighborhood: neighborhood,
        isBottomSheetOpen: true,
      }),

    closeBottomSheet: () =>
      set({
        isBottomSheetOpen: false,
      }),
  }));