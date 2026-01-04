import { create } from "zustand";

interface UIState {
    // Modal states
    isAIModalOpen: boolean;
    isShareModalOpen: boolean;
    isCreateModalOpen: boolean;

    // Sidebar/nav states
    isSidebarOpen: boolean;
    isMobileNavOpen: boolean;

    // Theme
    theme: "light" | "dark" | "system";

    // Actions
    setAIModalOpen: (open: boolean) => void;
    setShareModalOpen: (open: boolean) => void;
    setCreateModalOpen: (open: boolean) => void;
    setSidebarOpen: (open: boolean) => void;
    setMobileNavOpen: (open: boolean) => void;
    setTheme: (theme: "light" | "dark" | "system") => void;
    toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    // Initial states
    isAIModalOpen: false,
    isShareModalOpen: false,
    isCreateModalOpen: false,
    isSidebarOpen: true,
    isMobileNavOpen: false,
    theme: "system",

    // Actions
    setAIModalOpen: (isAIModalOpen) => set({ isAIModalOpen }),
    setShareModalOpen: (isShareModalOpen) => set({ isShareModalOpen }),
    setCreateModalOpen: (isCreateModalOpen) => set({ isCreateModalOpen }),
    setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
    setMobileNavOpen: (isMobileNavOpen) => set({ isMobileNavOpen }),
    setTheme: (theme) => set({ theme }),
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
