"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { TrendingListSkeleton } from "@/components/ui/Loader";
import { FireIcon, HeartIcon } from "@/components/ui/Icons";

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
        <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FireIcon className="h-5 w-5 text-orange-400" />
                    <h1 className="text-lg font-semibold text-white">Trending</h1>
                </div>
                <div className="flex rounded-lg bg-white/5 p-0.5">
                    {(["today", "week", "month", "all"] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTimeFilter(t)}
                            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-all duration-200 ${timeFilter === t
                                ? "bg-white/10 text-white"
                                : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {t === "all" ? "All" : t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <TrendingListSkeleton count={5} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-3">
                        <FireIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-500">No trending posts yet</p>
                </div>
            ) : (
                <>
                    {/* Compact Trending List */}
                    <div className="space-y-2">
                        {posts.map((post, index) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group flex cursor-pointer items-center gap-3 rounded-lg bg-white/[0.02] p-2 transition-all duration-200 hover:bg-white/[0.05]"
                            >
                                {/* Rank */}
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/5 text-xs font-bold text-gray-500">
                                    {index + 1}
                                </div>

                                {/* Image */}
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md">
                                    <img
                                        src={post.thumbnail_url || post.image_url}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-110"
                                        loading="lazy"
                                    />
                                </div>

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                    <h2 className="line-clamp-1 text-sm font-medium text-white transition-colors group-hover:text-[#A7F175]">
                                        {post.title}
                                    </h2>
                                    <p className="text-xs text-gray-500">@{post.user.username}</p>
                                </div>

                                {/* Stats */}
                                <div className="flex shrink-0 items-center gap-1 text-gray-500">
                                    <HeartIcon filled className="h-3.5 w-3.5 text-red-400" />
                                    <span className="text-xs">{post.likes_count.toLocaleString()}</span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Compact Load More */}
                    {hasMore && (
                        <div className="flex justify-center pt-2">
                            <button
                                onClick={() => fetchPosts()}
                                disabled={loadingMore}
                                className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-gray-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                            >
                                {loadingMore ? (
                                    <span className="flex items-center gap-2">
                                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                                        Loading...
                                    </span>
                                ) : (
                                    "Load more"
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
