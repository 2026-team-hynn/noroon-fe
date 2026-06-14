import { create } from "zustand";

interface SurveyState {
  deposit: number;
  rent: number;
  duration: number;
  station: string;
  commuteTime: number;

  setDeposit: (v: number) => void;
  setRent: (v: number) => void;
  setDuration: (v: number) => void;
  setStation: (v: string) => void;
  setCommuteTime: (v: number) => void;
}

export const useSurveyStore = create<SurveyState>(
  (set) => ({
    deposit: 0,
    rent: 0,
    duration: 12,
    station: "",
    commuteTime: 40,

    setDeposit: (deposit) => set({ deposit }),
    setRent: (rent) => set({ rent }),
    setDuration: (duration) => set({ duration }),
    setStation: (station) => set({ station }),
    setCommuteTime: (commuteTime) => set({ commuteTime }),
  })
);