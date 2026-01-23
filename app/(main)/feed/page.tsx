"use client";

import Link from "next/link";
import { useState } from "react";

// Mock data for feed posts
const mockPosts = [
    {
        id: "1",
        title: "Cyberpunk city at night with neon lights",
        image_url: "https://picsum.photos/400/500?random=1",
        user: { username: "artmaster", avatar: null },
        likes_count: 1247,
        comments_count: 89,
        ai_tool: "Midjourney",
        tags: ["cyberpunk", "city", "neon"],
    },
    {
        id: "2",
        title: "Portrait of a fantasy warrior queen",
        image_url: "https://picsum.photos/400/500?random=2",
        user: { username: "dreamweaver", avatar: null },
        likes_count: 892,
        comments_count: 45,
        ai_tool: "DALL-E 3",
        tags: ["fantasy", "portrait", "character"],
    },
    {
        id: "3",
        title: "Minimalist logo design for tech startup",
        image_url: "https://picsum.photos/400/500?random=3",
        user: { username: "designpro", avatar: null },
        likes_count: 567,
        comments_count: 23,
        ai_tool: "Stable Diffusion",
        tags: ["logo", "minimalist", "branding"],
    },
];

export default function FeedPage() {
    const [filter, setFilter] = useState<"all" | "following">("all");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    Your Feed
                </h1>
                <div className="flex rounded-full bg-white/5 p-1">
                    {(["all", "following"] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${filter === f
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {f === "all" ? "For You" : "Following"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Posts Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {mockPosts.map((post) => (
                    <article
                        key={post.id}
                        className="group overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10 hover:bg-white/[0.04]"
                    >
                        {/* Image */}
                        <Link href={`/post/${post.id}`} className="block aspect-[4/5] overflow-hidden">
                            <img
                                src={post.image_url}
                                alt={post.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                loading="lazy"
                            />
                        </Link>

                        {/* Content */}
                        <div className="p-4">
                            {/* Author */}
                            <div className="mb-3 flex items-center gap-2">
                                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                                <Link
                                    href={`/profile/${post.user.username}`}
                                    className="text-sm text-gray-400 hover:text-white"
                                >
                                    @{post.user.username}
                                </Link>
                            </div>

                            {/* Title */}
                            <Link href={`/post/${post.id}`}>
                                <h2 className="mb-2 line-clamp-2 font-medium text-white transition-colors group-hover:text-[#A7F175]">
                                    {post.title}
                                </h2>
                            </Link>

                            {/* Tags */}
                            <div className="mb-3 flex flex-wrap gap-1.5">
                                {post.tags.slice(0, 3).map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-gray-500"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1">❤️ {post.likes_count}</span>
                                    <span className="flex items-center gap-1">💬 {post.comments_count}</span>
                                </div>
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
