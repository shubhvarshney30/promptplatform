import { useEffect } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { useAuth } from "./useAuth";

/**
 * Hook to fetch and track unread notification count
 */
export function useNotificationCount() {
    const { isAuthenticated } = useAuth();
    const { unreadCount, setUnreadCount, setLoading } = useNotificationStore();

    useEffect(() => {
        if (!isAuthenticated) {
            setUnreadCount(0);
            return;
        }

        const fetchCount = async () => {
            try {
                setLoading(true);
                const res = await fetch("/api/notifications?limit=1");
                if (res.ok) {
                    const data = await res.json();
                    setUnreadCount(data.meta?.unreadCount || 0);
                }
            } catch (error) {
                console.error("Failed to fetch notification count:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCount();

        // Refresh every 60 seconds
        const interval = setInterval(fetchCount, 60000);
        return () => clearInterval(interval);
    }, [isAuthenticated, setUnreadCount, setLoading]);

    return unreadCount;
}
