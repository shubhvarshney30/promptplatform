"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { TrendingListSkeleton, Loader } from "@/components/ui/Loader";

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    likes_count: number;
    ai_tool: string;
    user: {
        username: string;
        profile_picture_url: string | null;
    };
}

export default function TrendingPage() {
    const [timeFilter, setTimeFilter] = useState<"today" | "week" | "month" | "all">("week");
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [cursor, setCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const fetchPosts = useCallback(async (reset = false) => {
        try {
            if (reset) {
                setLoading(true);
                setPosts([]);
            } else {
                setLoadingMore(true);
            }

            const params = new URLSearchParams({
                type: "trending",
                limit: "20",
            });

            if (cursor && !reset) {
                params.set("cursor", cursor);
            }

            const res = await fetch(`/api/posts?${params}`);
            const data = await res.json();

            if (data.success) {
                if (reset) {
                    setPosts(data.data);
                } else {
                    setPosts((prev) => [...prev, ...data.data]);
                }
                setCursor(data.meta.cursor);
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Failed to fetch trending:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [cursor]);

    useEffect(() => {
        setCursor(null);
        fetchPosts(true);
    }, [timeFilter]);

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

            {/* Loading State */}
            {loading ? (
                <TrendingListSkeleton count={5} />
            ) : posts.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-gray-500">No trending posts yet. Be the first!</p>
                </div>
            ) : (
                <>
                    {/* Trending List */}
                    <div className="space-y-4">
                        {posts.map((post, index) => (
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
                                            src={post.thumbnail_url || post.image_url}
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
                    {hasMore && (
                        <div className="flex justify-center pt-4">
                            <button
                                onClick={() => fetchPosts()}
                                disabled={loadingMore}
                                className="btn-secondary"
                            >
                                {loadingMore ? "Loading..." : "Load more"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
