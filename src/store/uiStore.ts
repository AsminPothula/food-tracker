import { create } from "zustand";

interface UIState {
  selectedYear: number;
  expandedMonth: number | null;
  searchText: string;
  minRating: number;
  monthFilter: number | null;
  setYear: (y: number) => void;
  setExpandedMonth: (m: number | null) => void;
  setSearchText: (s: string) => void;
  setMinRating: (r: number) => void;
  setMonthFilter: (m: number | null) => void;
}

const now = new Date();

export const useUIStore = create<UIState>((set) => ({
  selectedYear: now.getFullYear(),
  expandedMonth: now.getMonth(),
  searchText: "",
  minRating: 0,
  monthFilter: null,
  setYear: (selectedYear) => set({ selectedYear }),
  setExpandedMonth: (expandedMonth) => set({ expandedMonth }),
  setSearchText: (searchText) => set({ searchText }),
  setMinRating: (minRating) => set({ minRating }),
  setMonthFilter: (monthFilter) => set({ monthFilter }),
}));
