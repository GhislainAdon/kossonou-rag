import { create } from "zustand";

type AppView =
  | "chat"
  | "admin-documents"
  | "admin-users"
  | "admin-monitoring"
  | "admin-settings";

interface AppState {
  currentView: AppView;
  sidebarOpen: boolean;
  currentWorkspaceId: string | null;
  setView: (view: AppView) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentWorkspace: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentView: "chat",
  sidebarOpen: true,
  currentWorkspaceId: null,
  setView: (view) => set({ currentView: view }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCurrentWorkspace: (id) => set({ currentWorkspaceId: id }),
}));
