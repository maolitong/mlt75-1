import { create } from 'zustand';

interface UIState {
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  dataPanelOpen: boolean;
  showControlPoints: boolean;
  showGrid: boolean;

  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  toggleDataPanel: () => void;
  setLeftPanelOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  setDataPanelOpen: (open: boolean) => void;
  setShowControlPoints: (show: boolean) => void;
  setShowGrid: (show: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  leftPanelOpen: true,
  rightPanelOpen: true,
  dataPanelOpen: true,
  showControlPoints: true,
  showGrid: true,

  toggleLeftPanel: () => set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),
  toggleRightPanel: () => set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
  toggleDataPanel: () => set((state) => ({ dataPanelOpen: !state.dataPanelOpen })),
  setLeftPanelOpen: (open) => set({ leftPanelOpen: open }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setDataPanelOpen: (open) => set({ dataPanelOpen: open }),
  setShowControlPoints: (show) => set({ showControlPoints: show }),
  setShowGrid: (show) => set({ showGrid: show }),
}));
