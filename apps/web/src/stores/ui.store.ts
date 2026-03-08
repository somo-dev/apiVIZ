import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  sidebarWidth: number;
  splitRatio: number;

  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  setSplitRatio: (ratio: number) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  sidebarWidth: 260,
  splitRatio: 0.4,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarWidth: (sidebarWidth) => set({ sidebarWidth }),
  setSplitRatio: (splitRatio) => set({ splitRatio }),
}));
