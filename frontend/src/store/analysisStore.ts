import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ScanResult, ScanHistoryItem } from '@/types/analysis';

interface AnalysisStore {
  currentResult: ScanResult | null;
  history: ScanHistoryItem[];
  isAnalyzing: boolean;
  setCurrentResult: (result: ScanResult | null) => void;
  addToHistory: (item: ScanHistoryItem) => void;
  clearHistory: () => void;
  setIsAnalyzing: (val: boolean) => void;
  deleteHistoryItem: (id: string) => void;
}

export const useAnalysisStore = create<AnalysisStore>()(
  persist(
    (set) => ({
      currentResult: null,
      history: [],
      isAnalyzing: false,

      setCurrentResult: (result) => set({ currentResult: result }),

      addToHistory: (item) =>
        set((state) => ({
          history: [item, ...state.history].slice(0, 500), // cap at 500
        })),

      clearHistory: () => set({ history: [] }),

      setIsAnalyzing: (val) => set({ isAnalyzing: val }),

      deleteHistoryItem: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),
    }),
    {
      name: 'phishguard-history',
      partialize: (state) => ({ history: state.history }),
    }
  )
);
