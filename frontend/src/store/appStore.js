import { create } from 'zustand';

export const useAppStore = create((set) => ({
  sidebarOpen: true,
  alerts: [],
  notifications: [],
  unreadCount: 0,
  toast: null,
  soundEnabled: true,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setAlerts: (alerts) => set({ alerts }),
  setNotifications: (notifications, unreadCount) => set({ notifications, unreadCount }),
  showToast: (toast) => {
    set({ toast });
    setTimeout(() => set({ toast: null }), 5000);
  },
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
}));
