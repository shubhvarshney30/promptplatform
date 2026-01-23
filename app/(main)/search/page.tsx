"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

const mockResults = {
    posts: [
        { id: "1", title: "Fantasy dragon in mountains", image: "https://picsum.photos/300/400?random=30", likes: 892 },
        { id: "2", title: "Magical forest scene", image: "https://picsum.photos/300/400?random=31", likes: 654 },
        { id: "3", title: "Castle in the clouds", image: "https://picsum.photos/300/400?random=32", likes: 543 },
    ],
    users: [
        { username: "artmaster", followers: 5200, posts: 45 },
        { username: "fantasyforge", followers: 3400, posts: 32 },
    ],
    tags: [
        { name: "fantasy", count: 12500 },
        { name: "dragon", count: 4500 },
    ],
};

export default function SearchPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const [activeTab, setActiveTab] = useState<"posts" | "users" | "tags">("posts");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    Search Results
                </h1>
                {query && (
                    <p className="mt-2 text-gray-500">
                        Showing results for &quot;<span className="text-white">{query}</span>&quot;
                    </p>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 rounded-full bg-white/5 p-1">
                {(["posts", "users", "tags"] as const).map((tab) => (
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

            {/* Results */}
            {activeTab === "posts" && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {mockResults.posts.map((post) => (
                        <Link
                            key={post.id}
                            href={`/post/${post.id}`}
                            className="group overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10"
                        >
                            <div className="aspect-[3/4] overflow-hidden">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    loading="lazy"
                                />
                            </div>
                            <div className="p-3">
                                <h3 className="line-clamp-1 text-sm font-medium text-white">
                                    {post.title}
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">❤️ {post.likes}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {activeTab === "users" && (
                <div className="space-y-3">
                    {mockResults.users.map((user) => (
                        <Link
                            key={user.username}
                            href={`/profile/${user.username}`}
                            className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-white/10 hover:bg-white/[0.04]"
                        >
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                            <div className="flex-1">
                                <p className="font-medium text-white">@{user.username}</p>
                                <p className="text-sm text-gray-500">
                                    {user.followers.toLocaleString()} followers • {user.posts} posts
                                </p>
                            </div>
                            <button className="btn-secondary text-sm">Follow</button>
                        </Link>
                    ))}
                </div>
            )}

            {activeTab === "tags" && (
                <div className="grid gap-3 sm:grid-cols-2">
                    {mockResults.tags.map((tag) => (
                        <Link
                            key={tag.name}
                            href={`/search?q=%23${tag.name}`}
                            className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-[#A7F175]/50 hover:bg-[#A7F175]/5"
                        >
                            <span className="text-lg text-[#A7F175]">#{tag.name}</span>
                            <span className="text-sm text-gray-500">{tag.count.toLocaleString()} posts</span>
                        </Link>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!query && (
                <div className="py-12 text-center">
                    <div className="text-5xl">🔍</div>
                    <p className="mt-4 text-gray-500">Enter a search term to find prompts, users, or tags</p>
                </div>
            )}
        </div>
    );
}
