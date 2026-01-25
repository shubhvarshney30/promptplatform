"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { NotificationListSkeleton } from "@/components/ui/Loader";

interface Notification {
    id: string;
    notification_type: "like" | "comment" | "follow" | "reply" | "mention" | "system";
    entity_type?: string;
    entity_id?: string;
    content?: string;
    is_read: boolean;
    created_at: string;
    actor?: {
        id: string;
        username: string;
        profile_picture_url: string | null;
    };
}

const notificationIcons: Record<string, string> = {
    like: "❤️",
    comment: "💬",
    follow: "👤",
    reply: "↩️",
    mention: "@",
    system: "🔔",
};

const notificationText: Record<string, string> = {
    like: "liked your post",
    comment: "commented on your post",
    follow: "started following you",
    reply: "replied to your comment",
    mention: "mentioned you",
    system: "",
};

export default function NotificationsPage() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        async function fetchNotifications() {
            try {
                const res = await fetch("/api/notifications");
                const data = await res.json();

                if (data.success) {
                    setNotifications(data.data);
                    setUnreadCount(data.meta.unreadCount);
                } else if (data.error?.code === "UNAUTHORIZED") {
                    router.push("/login");
                }
            } catch (error) {
                console.error("Failed to fetch notifications:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchNotifications();
    }, [router]);

    const markAllAsRead = async () => {
        try {
            const res = await fetch("/api/notifications/read", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ markAll: true }),
            });

            if (res.ok) {
                setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
                setUnreadCount(0);
            }
        } catch (error) {
            console.error("Failed to mark as read:", error);
        }
    };

    const getNotificationLink = (notification: Notification): string => {
        if (notification.notification_type === "follow" && notification.actor) {
            return `/profile/${notification.actor.username}`;
        }
        if (notification.entity_type === "post" && notification.entity_id) {
            return `/post/${notification.entity_id}`;
        }
        return "#";
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="heading-display text-2xl text-white md:text-3xl">🔔 Notifications</h1>
                </div>
                <NotificationListSkeleton count={5} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="heading-display text-2xl text-white md:text-3xl">🔔 Notifications</h1>
                    {unreadCount > 0 && (
                        <p className="mt-1 text-gray-500">{unreadCount} unread</p>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="text-sm text-[#A7F175] transition-colors hover:text-[#8BD95E]"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {/* Notifications List */}
            {notifications.length > 0 ? (
                <div className="space-y-2">
                    {notifications.map((notification) => (
                        <Link
                            key={notification.id}
                            href={getNotificationLink(notification)}
                            className={`flex items-start gap-4 rounded-xl p-4 transition-colors ${notification.is_read
                                ? "bg-white/[0.02] hover:bg-white/[0.04]"
                                : "bg-[#A7F175]/5 border-l-2 border-[#A7F175]"
                                }`}
                        >
                            {/* Actor Avatar */}
                            {notification.actor?.profile_picture_url ? (
                                <img
                                    src={notification.actor.profile_picture_url}
                                    alt={notification.actor.username}
                                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg">
                                    {notificationIcons[notification.notification_type] || "🔔"}
                                </div>
                            )}

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-300">
                                    {notification.actor && (
                                        <span className="font-medium text-white">
                                            @{notification.actor.username}
                                        </span>
                                    )}{" "}
                                    {notification.content || notificationText[notification.notification_type]}
                                </p>
                                <p className="mt-1 text-xs text-gray-600">
                                    {new Date(notification.created_at).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        hour: "numeric",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>

                            {/* Icon indicator */}
                            <div className="text-lg">
                                {notificationIcons[notification.notification_type] || "🔔"}
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center">
                    <div className="text-5xl">🔔</div>
                    <h2 className="mt-4 text-lg font-semibold text-white">No notifications yet</h2>
                    <p className="mt-2 text-gray-500">
                        When someone interacts with your content, you&apos;ll see it here
                    </p>
                </div>
            )}
        </div>
    );
}
