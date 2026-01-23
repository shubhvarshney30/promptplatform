"use client";

import Link from "next/link";
import { useState } from "react";

interface Notification {
    id: string;
    type: "like" | "comment" | "follow" | "mention";
    actor: string;
    content: string;
    post_id?: string;
    is_read: boolean;
    created_at: string;
}

const mockNotifications: Notification[] = [
    { id: "1", type: "like", actor: "artmaster", content: "liked your post", post_id: "1", is_read: false, created_at: "2024-01-15T10:30:00Z" },
    { id: "2", type: "comment", actor: "designpro", content: "commented on your post: 'Amazing work!'", post_id: "2", is_read: false, created_at: "2024-01-15T09:00:00Z" },
    { id: "3", type: "follow", actor: "creativemind", content: "started following you", is_read: true, created_at: "2024-01-14T18:30:00Z" },
    { id: "4", type: "mention", actor: "techvisions", content: "mentioned you in a comment", post_id: "3", is_read: true, created_at: "2024-01-14T14:00:00Z" },
];

const notificationIcons: Record<string, string> = {
    like: "❤️",
    comment: "💬",
    follow: "👤",
    mention: "@",
};

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState(mockNotifications);
    const unreadCount = notifications.filter((n) => !n.is_read).length;

    const markAllAsRead = () => {
        setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
    };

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
                        <div
                            key={notification.id}
                            className={`flex items-start gap-4 rounded-xl p-4 transition-colors ${notification.is_read
                                    ? "bg-white/[0.02]"
                                    : "bg-[#A7F175]/5 border-l-2 border-[#A7F175]"
                                }`}
                        >
                            {/* Icon */}
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg">
                                {notificationIcons[notification.type]}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-300">
                                    <Link
                                        href={`/profile/${notification.actor}`}
                                        className="font-medium text-white hover:text-[#A7F175]"
                                    >
                                        @{notification.actor}
                                    </Link>{" "}
                                    {notification.content}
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

                            {/* Post Preview */}
                            {notification.post_id && (
                                <Link
                                    href={`/post/${notification.post_id}`}
                                    className="shrink-0 h-12 w-12 overflow-hidden rounded-lg bg-white/10"
                                >
                                    <img
                                        src={`https://picsum.photos/48/48?random=${notification.post_id}`}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                </Link>
                            )}
                        </div>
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
