import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Notifications - PromptGo",
    description: "View your notifications",
};

const mockNotifications = [
    { id: 1, type: "like", actor: "alice", content: "liked your post", time: "2h ago", read: false },
    { id: 2, type: "comment", actor: "bob", content: "commented on your post", time: "3h ago", read: false },
    { id: 3, type: "follow", actor: "charlie", content: "started following you", time: "1d ago", read: true },
];

export default function NotificationsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    🔔 Notifications
                </h1>
                <button className="text-sm text-indigo-600 hover:underline">
                    Mark all as read
                </button>
            </div>

            {/* Notifications List */}
            <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
                {mockNotifications.map((notification) => (
                    <div
                        key={notification.id}
                        className={`flex items-start gap-4 p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${!notification.read ? "bg-indigo-50/50 dark:bg-indigo-900/20" : ""
                            }`}
                    >
                        <div className="relative">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400" />
                            {!notification.read && (
                                <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-indigo-600 dark:border-gray-900" />
                            )}
                        </div>
                        <div className="flex-1">
                            <p className="text-gray-900 dark:text-white">
                                <span className="font-medium">@{notification.actor}</span>{" "}
                                {notification.content}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">{notification.time}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Load More */}
            <div className="text-center">
                <button className="text-sm text-indigo-600 hover:underline">
                    Load more notifications
                </button>
            </div>
        </div>
    );
}
