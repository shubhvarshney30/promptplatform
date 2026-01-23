"use client";

import Link from "next/link";
import { useState } from "react";

const trendingPosts = [
    {
        id: "1",
        title: "Ethereal forest with bioluminescent plants",
        image_url: "https://picsum.photos/400/500?random=20",
        user: { username: "naturelover" },
        likes_count: 3420,
        ai_tool: "Midjourney",
    },
    {
        id: "2",
        title: "Retro-futuristic car design concept",
        image_url: "https://picsum.photos/400/500?random=21",
        user: { username: "techvisions" },
        likes_count: 2890,
        ai_tool: "DALL-E 3",
    },
    {
        id: "3",
        title: "Underwater alien civilization",
        image_url: "https://picsum.photos/400/500?random=22",
        user: { username: "scifiart" },
        likes_count: 2567,
        ai_tool: "Stable Diffusion",
    },
    {
        id: "4",
        title: "Steampunk clockwork dragon",
        image_url: "https://picsum.photos/400/500?random=23",
        user: { username: "fantasyforge" },
        likes_count: 2234,
        ai_tool: "Leonardo",
    },
    {
        id: "5",
        title: "Minimalist geometric logo collection",
        image_url: "https://picsum.photos/400/500?random=24",
        user: { username: "designstudio" },
        likes_count: 1890,
        ai_tool: "Midjourney",
    },
    {
        id: "6",
        title: "Photorealistic mountain landscape",
        image_url: "https://picsum.photos/400/500?random=25",
        user: { username: "photoreal" },
        likes_count: 1654,
        ai_tool: "DALL-E 3",
    },
];

export default function TrendingPage() {
    const [timeFilter, setTimeFilter] = useState<"today" | "week" | "month" | "all">("today");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="heading-display text-2xl text-white md:text-3xl">🔥 Trending</h1>
                    <p className="mt-1 text-gray-500">Most popular prompts right now</p>
                </div>
                <div className="flex rounded-full bg-white/5 p-1">
                    {(["today", "week", "month", "all"] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTimeFilter(t)}
                            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors sm:px-4 sm:text-sm ${timeFilter === t
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {t === "all" ? "All Time" : t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Trending List */}
            <div className="space-y-4">
                {trendingPosts.map((post, index) => (
                    <article
                        key={post.id}
                        className="group flex gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-white/10 hover:bg-white/[0.04]"
                    >
                        {/* Rank */}
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/5 text-lg font-bold text-gray-500">
                            {index + 1}
                        </div>

                        {/* Image */}
                        <Link href={`/post/${post.id}`} className="shrink-0">
                            <div className="h-20 w-20 overflow-hidden rounded-xl sm:h-24 sm:w-24">
                                <img
                                    src={post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                    loading="lazy"
                                />
                            </div>
                        </Link>

                        {/* Content */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                                <Link href={`/post/${post.id}`}>
                                    <h2 className="line-clamp-2 font-medium text-white transition-colors group-hover:text-[#A7F175]">
                                        {post.title}
                                    </h2>
                                </Link>
                                <Link
                                    href={`/profile/${post.user.username}`}
                                    className="mt-1 text-sm text-gray-500 hover:text-gray-300"
                                >
                                    @{post.user.username}
                                </Link>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>❤️ {post.likes_count.toLocaleString()}</span>
                                <span className="text-xs">{post.ai_tool}</span>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {/* Load More */}
            <div className="flex justify-center pt-4">
                <button className="btn-secondary">Load more</button>
            </div>
        </div>
    );
}
