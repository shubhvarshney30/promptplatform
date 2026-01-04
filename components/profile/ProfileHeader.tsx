import Link from "next/link";
import type { User } from "@/types/user";

interface ProfileHeaderProps {
    user: User;
    isOwnProfile?: boolean;
    isFollowing?: boolean;
    onFollow?: () => void;
    onEditProfile?: () => void;
}

export function ProfileHeader({
    user,
    isOwnProfile = false,
    isFollowing = false,
    onFollow,
    onEditProfile,
}: ProfileHeaderProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                {/* Avatar */}
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-indigo-400 to-purple-400">
                    {user.profile_picture_url && (
                        <img
                            src={user.profile_picture_url}
                            alt={user.username}
                            className="h-full w-full object-cover"
                        />
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        @{user.username}
                    </h1>

                    {user.bio && (
                        <p className="mt-2 text-gray-600 dark:text-gray-400">{user.bio}</p>
                    )}

                    {/* Stats */}
                    <div className="mt-4 flex justify-center gap-6 sm:justify-start">
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {user.posts_count || 0}
                            </p>
                            <p className="text-sm text-gray-500">Posts</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {user.followers_count?.toLocaleString() || 0}
                            </p>
                            <p className="text-sm text-gray-500">Followers</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {user.following_count || 0}
                            </p>
                            <p className="text-sm text-gray-500">Following</p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    {isOwnProfile ? (
                        <button
                            onClick={onEditProfile}
                            className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            Edit Profile
                        </button>
                    ) : (
                        <button
                            onClick={onFollow}
                            className={`rounded-lg px-6 py-2 font-medium ${isFollowing
                                    ? "border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                                }`}
                        >
                            {isFollowing ? "Following" : "Follow"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
