"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { NotificationListSkeleton } from "@/components/ui/Loader";
import { BellIcon, HeartIcon, CommentIcon, UserIcon, ReplyIcon, AtSymbolIcon } from "@/components/ui/Icons";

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

const notificationIcons: Record<string, React.FC<{ className?: string }>> = {
    like: HeartIcon,
    comment: CommentIcon,
    follow: UserIcon,
    reply: ReplyIcon,
    mention: AtSymbolIcon,
    system: BellIcon,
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
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <BellIcon className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Notifications</h1>
                </div>
                <NotificationListSkeleton count={5} />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <BellIcon className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Notifications</h1>
                    {unreadCount > 0 && (
                        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {unreadCount}
                        </span>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="cursor-pointer text-xs text-[#A7F175] transition-colors hover:text-[#8BD95E]"
                    >
                        Mark all read
                    </button>
                )}
            </div>

            {/* Notifications List */}
            {notifications.length > 0 ? (
                <div className="space-y-1">
                    {notifications.map((notification) => {
                        const IconComponent = notificationIcons[notification.notification_type] || BellIcon;
                        return (
                            <Link
                                key={notification.id}
                                href={getNotificationLink(notification)}
                                className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-all duration-200 ${notification.is_read
                                    ? "bg-white/[0.02] hover:bg-white/[0.04]"
                                    : "border-l-2 border-[#A7F175] bg-[#A7F175]/5"
                                    }`}
                            >
                                {/* Actor Avatar or Icon */}
                                {notification.actor?.profile_picture_url ? (
                                    <img
                                        src={notification.actor.profile_picture_url}
                                        alt={notification.actor.username}
                                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                                        <IconComponent className="h-4 w-4 text-gray-400" />
                                    </div>
                                )}

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm text-gray-300">
                                        {notification.actor && (
                                            <span className="font-medium text-white">
                                                @{notification.actor.username}
                                            </span>
                                        )}{" "}
                                        {notification.content || notificationText[notification.notification_type]}
                                    </p>
                                    <p className="mt-0.5 text-xs text-gray-600">
                                        {new Date(notification.created_at).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            hour: "numeric",
                                            minute: "2-digit",
                                        })}
                                    </p>
                                </div>

                                {/* Icon indicator */}
                                <div className={`shrink-0 ${notification.notification_type === 'like' ? 'text-red-400' : 'text-gray-500'}`}>
                                    <IconComponent className="h-4 w-4" />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-4">
                        <BellIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <h2 className="text-sm font-medium text-white">No notifications yet</h2>
                    <p className="mt-1 text-xs text-gray-500">
                        When someone interacts with your content, you&apos;ll see it here
                    </p>
                </div>
            )}
        </div>
    );
}
