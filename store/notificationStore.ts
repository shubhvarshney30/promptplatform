import { create } from "zustand";
import type { Notification } from "@/types/notification";

interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    setNotifications: (notifications: Notification[]) => void;
    addNotification: (notification: Notification) => void;
    markAsRead: (notificationIds: string[]) => void;
    markAllAsRead: () => void;
    setUnreadCount: (count: number) => void;
    setLoading: (loading: boolean) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
    notifications: [],
    unreadCount: 0,
    isLoading: false,

    setNotifications: (notifications) =>
        set({
            notifications,
            unreadCount: notifications.filter((n) => !n.is_read).length,
        }),

    addNotification: (notification) =>
        set((state) => ({
            notifications: [notification, ...state.notifications],
            unreadCount: state.unreadCount + (notification.is_read ? 0 : 1),
        })),

    markAsRead: (notificationIds) =>
        set((state) => ({
            notifications: state.notifications.map((n) =>
                notificationIds.includes(n.id) ? { ...n, is_read: true } : n
            ),
            unreadCount: state.unreadCount - notificationIds.length,
        })),

    markAllAsRead: () =>
        set((state) => ({
            notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
            unreadCount: 0,
        })),

    setUnreadCount: (unreadCount) => set({ unreadCount }),

    setLoading: (isLoading) => set({ isLoading }),
}));
