"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { PostGridSkeleton, Loader } from "@/components/ui/Loader";

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    ai_tool: string;
    tags: string[];
    likes_count: number;
    comments_count: number;
    is_liked: boolean;
    user: {
        id: string;
        username: string;
        profile_picture_url: string | null;
    };
}

export default function FeedPage() {
    const [filter, setFilter] = useState<"all" | "following">("all");
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);

    const fetchPosts = useCallback(async (reset = false) => {
        try {
            if (reset) {
                setLoading(true);
                setPosts([]);
            } else {
                setLoadingMore(true);
            }

            const params = new URLSearchParams({
                limit: "20",
                type: filter === "following" ? "following" : "home",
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
            console.error("Failed to fetch posts:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [filter, cursor]);

    useEffect(() => {
        setCursor(null);
        fetchPosts(true);
    }, [filter]);

    const handleLike = async (postId: string) => {
        try {
            const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setPosts((prev) =>
                    prev.map((p) =>
                        p.id === postId
                            ? { ...p, is_liked: data.data.is_liked, likes_count: data.data.likes_count }
                            : p
                    )
                );
            }
        } catch (error) {
            console.error("Like failed:", error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="heading-display text-2xl text-white md:text-3xl">Your Feed</h1>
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

            {/* Loading State */}
            {loading ? (
                <PostGridSkeleton count={6} />
            ) : posts.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-gray-500">No posts yet. Be the first to share!</p>
                    <Link href="/create" className="btn-primary mt-4 inline-block">
                        Create Post
                    </Link>
                </div>
            ) : (
                <>
                    {/* Posts Grid */}
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post) => (
                            <article
                                key={post.id}
                                className="group overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10 hover:bg-white/[0.04]"
                            >
                                {/* Image */}
                                <Link href={`/post/${post.id}`} className="block aspect-[4/5] overflow-hidden">
                                    <img
                                        src={post.thumbnail_url || post.image_url}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                </Link>

                                {/* Content */}
                                <div className="p-4">
                                    {/* Author */}
                                    <div className="mb-3 flex items-center gap-2">
                                        {post.user.profile_picture_url ? (
                                            <img
                                                src={post.user.profile_picture_url}
                                                alt={post.user.username}
                                                className="h-7 w-7 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                                        )}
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
                                    {post.tags && post.tags.length > 0 && (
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
                                    )}

                                    {/* Stats */}
                                    <div className="flex items-center justify-between text-sm text-gray-500">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => handleLike(post.id)}
                                                className={`flex items-center gap-1 transition-colors ${post.is_liked ? "text-red-500" : "hover:text-red-400"
                                                    }`}
                                            >
                                                {post.is_liked ? "❤️" : "🤍"} {post.likes_count}
                                            </button>
                                            <span className="flex items-center gap-1">💬 {post.comments_count}</span>
                                        </div>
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
