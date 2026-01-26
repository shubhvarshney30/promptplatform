"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { SparklesIcon, PhotoIcon, UserIcon, CubeIcon, MegaphoneIcon, CodeIcon, HeartIcon, ChevronRightIcon } from "@/components/ui/Icons";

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
    { id: "ai-art", label: "AI Art", Icon: SparklesIcon },
    { id: "photography", label: "Photography", Icon: PhotoIcon },
    { id: "character-design", label: "Characters", Icon: UserIcon },
    { id: "product-design", label: "Product", Icon: CubeIcon },
    { id: "marketing", label: "Marketing", Icon: MegaphoneIcon },
    { id: "code-generation", label: "Code", Icon: CodeIcon },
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
        <div className="space-y-6">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold text-white">Explore</h1>
            </div>

            {/* Categories - Compact Grid */}
            <section>
                <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">Categories</h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/feed?category=${cat.id}`}
                            className="group flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] p-3 transition-all duration-200 hover:border-white/10 hover:bg-white/[0.05]"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-gray-400 transition-colors group-hover:bg-[#A7F175]/10 group-hover:text-[#A7F175]">
                                <cat.Icon className="h-4 w-4" />
                            </div>
                            <span className="text-xs font-medium text-gray-400 group-hover:text-white">{cat.label}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Popular Tags - Horizontal Scroll */}
            <section>
                <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">Popular Tags</h2>
                <div className="flex flex-wrap gap-1.5">
                    {popularTags.map((tag) => (
                        <Link
                            key={tag}
                            href={`/search?q=${encodeURIComponent(tag)}`}
                            className="cursor-pointer rounded-md bg-white/5 px-2.5 py-1 text-xs text-gray-400 transition-all duration-200 hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured - Compact Grid */}
            <section>
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xs font-medium uppercase tracking-wider text-gray-500">Featured Today</h2>
                    <Link href="/trending" className="flex cursor-pointer items-center gap-1 text-xs text-[#A7F175] hover:text-[#8BD95E]">
                        View all <ChevronRightIcon className="h-3 w-3" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="aspect-square animate-pulse rounded-lg bg-white/5" />
                        ))}
                    </div>
                ) : featuredPosts.length === 0 ? (
                    <p className="text-sm text-gray-500">No featured posts yet</p>
                ) : (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {featuredPosts.slice(0, 4).map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg"
                            >
                                <img
                                    src={post.thumbnail_url || post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                    <div className="flex items-center gap-1 text-white">
                                        <HeartIcon filled className="h-4 w-4" />
                                        <span className="text-sm font-medium">{post.likes_count}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
