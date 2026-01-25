"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    likes_count: number;
    comments_count: number;
    ai_tool: string;
    user: {
        username: string;
        profile_picture_url: string | null;
    };
}

const categories = [
    { id: "ai-art", label: "AI Art", icon: "🎨" },
    { id: "photography", label: "Photography", icon: "📷" },
    { id: "character-design", label: "Characters", icon: "👤" },
    { id: "product-design", label: "Product", icon: "📦" },
    { id: "marketing", label: "Marketing", icon: "📝" },
    { id: "code-generation", label: "Code", icon: "💻" },
];

const popularTags = [
    "midjourney", "dalle", "portrait", "landscape", "fantasy", "scifi",
    "minimalist", "abstract", "realistic", "anime", "cyberpunk", "nature"
];

export default function ExplorePage() {
    const [featuredPosts, setFeaturedPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchFeatured() {
            try {
                const res = await fetch("/api/posts?type=trending&limit=8");
                const data = await res.json();
                if (data.success) {
                    setFeaturedPosts(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch featured:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchFeatured();
    }, []);

    return (
        <div className="space-y-10">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">Explore</h1>
                <p className="mt-2 text-gray-500">Discover amazing prompts by category</p>
            </div>

            {/* Categories Grid */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">Categories</h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/feed?category=${cat.id}`}
                            className="group flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-white/10 hover:bg-white/[0.05]"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-2xl transition-transform group-hover:scale-110">
                                {cat.icon}
                            </div>
                            <div>
                                <p className="font-medium text-white">{cat.label}</p>
                                <p className="text-sm text-gray-500">Browse prompts</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Popular Tags */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">Popular Tags</h2>
                <div className="flex flex-wrap gap-2">
                    {popularTags.map((tag) => (
                        <Link
                            key={tag}
                            href={`/search?q=${encodeURIComponent(tag)}`}
                            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-400 transition-all hover:border-[#A7F175]/50 hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">Featured Today</h2>
                    <Link href="/trending" className="text-sm text-[#A7F175] hover:text-[#8BD95E]">
                        View all →
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-white/5" />
                        ))}
                    </div>
                ) : featuredPosts.length === 0 ? (
                    <p className="text-gray-500">No featured posts yet</p>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {featuredPosts.slice(0, 4).map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group relative aspect-[3/4] overflow-hidden rounded-xl"
                            >
                                <img
                                    src={post.thumbnail_url || post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                <div className="absolute bottom-0 left-0 right-0 translate-y-4 p-4 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                                    <p className="text-sm font-medium text-white line-clamp-2">{post.title}</p>
                                    <p className="text-xs text-gray-400 mt-1">by @{post.user.username}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
