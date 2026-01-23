"use client";

import Link from "next/link";
import { useState } from "react";

const mockSavedPosts = [
    { id: "1", title: "Ethereal forest scene", image: "https://picsum.photos/300/400?random=50", user: "naturelover", ai_tool: "Midjourney" },
    { id: "2", title: "Cyberpunk character design", image: "https://picsum.photos/300/400?random=51", user: "techvisions", ai_tool: "DALL-E 3" },
    { id: "3", title: "Abstract geometric pattern", image: "https://picsum.photos/300/400?random=52", user: "designpro", ai_tool: "Stable Diffusion" },
    { id: "4", title: "Fantasy dragon illustration", image: "https://picsum.photos/300/400?random=53", user: "fantasyforge", ai_tool: "Leonardo" },
];

export default function SavedPage() {
    const [sortBy, setSortBy] = useState<"recent" | "oldest">("recent");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="heading-display text-2xl text-white md:text-3xl">🔖 Saved</h1>
                    <p className="mt-1 text-gray-500">{mockSavedPosts.length} items saved</p>
                </div>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "recent" | "oldest")}
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-[#A7F175]/50 focus:outline-none"
                >
                    <option value="recent" className="bg-black">Most Recent</option>
                    <option value="oldest" className="bg-black">Oldest First</option>
                </select>
            </div>

            {/* Saved Grid */}
            {mockSavedPosts.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {mockSavedPosts.map((post) => (
                        <article
                            key={post.id}
                            className="group overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10"
                        >
                            <Link href={`/post/${post.id}`} className="block aspect-[3/4] overflow-hidden">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    loading="lazy"
                                />
                            </Link>
                            <div className="p-4">
                                <Link href={`/post/${post.id}`}>
                                    <h3 className="line-clamp-1 font-medium text-white group-hover:text-[#A7F175]">
                                        {post.title}
                                    </h3>
                                </Link>
                                <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
                                    <Link href={`/profile/${post.user}`} className="hover:text-gray-300">
                                        @{post.user}
                                    </Link>
                                    <span className="text-xs">{post.ai_tool}</span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center">
                    <div className="text-5xl">🔖</div>
                    <h2 className="mt-4 text-lg font-semibold text-white">No saved posts yet</h2>
                    <p className="mt-2 text-gray-500">
                        Save prompts you love to view them later
                    </p>
                    <Link href="/explore" className="btn-primary mt-6 inline-block">
                        Explore prompts
                    </Link>
                </div>
            )}
        </div>
    );
}
