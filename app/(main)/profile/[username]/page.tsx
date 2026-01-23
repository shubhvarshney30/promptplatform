"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const mockUser = {
    username: "artmaster",
    bio: "Digital artist exploring the frontiers of AI creativity. Creating stunning visuals with Midjourney and DALL-E.",
    avatar: null,
    posts_count: 45,
    followers_count: 5200,
    following_count: 320,
    is_following: false,
};

const mockPosts = [
    { id: "1", image: "https://picsum.photos/300/400?random=40", likes: 892 },
    { id: "2", image: "https://picsum.photos/300/400?random=41", likes: 654 },
    { id: "3", image: "https://picsum.photos/300/400?random=42", likes: 543 },
    { id: "4", image: "https://picsum.photos/300/400?random=43", likes: 421 },
    { id: "5", image: "https://picsum.photos/300/400?random=44", likes: 387 },
    { id: "6", image: "https://picsum.photos/300/400?random=45", likes: 298 },
];

export default function ProfilePage() {
    const params = useParams();
    const username = params.username as string;
    const [activeTab, setActiveTab] = useState<"posts" | "liked" | "saved">("posts");
    const [isFollowing, setIsFollowing] = useState(mockUser.is_following);

    return (
        <div className="space-y-8">
            {/* Profile Header */}
            <div className="glass-card p-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    {/* Avatar */}
                    <div className="h-24 w-24 shrink-0 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />

                    {/* Info */}
                    <div className="flex-1 text-center sm:text-left">
                        <h1 className="text-2xl font-bold text-white">@{username}</h1>
                        <p className="mt-2 text-gray-400">{mockUser.bio}</p>

                        {/* Stats */}
                        <div className="mt-4 flex justify-center gap-6 sm:justify-start">
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">{mockUser.posts_count}</p>
                                <p className="text-sm text-gray-500">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">
                                    {mockUser.followers_count.toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-500">Followers</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">{mockUser.following_count}</p>
                                <p className="text-sm text-gray-500">Following</p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <button
                        onClick={() => setIsFollowing(!isFollowing)}
                        className={`${isFollowing ? "btn-secondary" : "btn-primary"} px-6`}
                    >
                        {isFollowing ? "Following" : "Follow"}
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 rounded-full bg-white/5 p-1">
                {(["posts", "liked", "saved"] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 rounded-full py-2 text-sm font-medium capitalize transition-colors ${activeTab === tab
                                ? "bg-white/10 text-white"
                                : "text-gray-500 hover:text-gray-300"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Posts Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {mockPosts.map((post) => (
                    <Link
                        key={post.id}
                        href={`/post/${post.id}`}
                        className="group relative aspect-[3/4] overflow-hidden rounded-xl"
                    >
                        <img
                            src={post.image}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                            loading="lazy"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="text-white">❤️ {post.likes}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
