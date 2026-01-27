"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { PostGridSkeleton } from "@/components/ui/Loader";

// SVG Icons
const HeartIcon = ({ filled, className = "" }: { filled?: boolean; className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} className={`h-4 w-4 ${className}`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
);

const CommentIcon = ({ className = "" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`h-4 w-4 ${className}`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
    </svg>
);

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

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

// Post Card Component with delayed hover preview
function PostCard({ post, onLike }: { post: Post; onLike: (id: string, e: React.MouseEvent) => void }) {
    const [showPreview, setShowPreview] = useState(false);
    const [previewPosition, setPreviewPosition] = useState({ x: 0, y: 0 });
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const cardRef = useRef<HTMLAnchorElement>(null);

    const handleMouseEnter = (e: React.MouseEvent) => {
        // Get card position for preview placement
        if (cardRef.current) {
            const rect = cardRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            setPreviewPosition({ x: centerX, y: centerY });
        }

        // Start 1 second timer
        hoverTimeoutRef.current = setTimeout(() => {
            setShowPreview(true);
        }, 1000);
    };

    const handleMouseLeave = () => {
        // Clear timer and hide preview
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
        setShowPreview(false);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);

    return (
        <>
            <Link
                ref={cardRef}
                href={`/post/${post.id}`}
                className="group relative cursor-pointer overflow-hidden rounded-lg bg-white/[0.02] transition-all duration-200 hover:bg-white/[0.04]"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {/* Square Aspect Ratio Image */}
                <div className="aspect-square overflow-hidden">
                    <img
                        src={post.thumbnail_url || post.image_url}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                    />
                </div>

                {/* Hover Overlay with Stats */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <div className="flex items-center gap-4 text-white">
                        <button
                            onClick={(e) => onLike(post.id, e)}
                            className="flex items-center gap-1 cursor-pointer"
                        >
                            <HeartIcon filled={post.is_liked} className={post.is_liked ? "text-red-500" : ""} />
                            <span className="text-sm font-medium">{post.likes_count}</span>
                        </button>
                        <div className="flex items-center gap-1">
                            <CommentIcon />
                            <span className="text-sm font-medium">{post.comments_count}</span>
                        </div>
                    </div>
                </div>

                {/* AI Tool Badge */}
                <div className="absolute left-1.5 top-1.5">
                    <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white/80 backdrop-blur-sm">
                        {post.ai_tool}
                    </span>
                </div>
            </Link>

            {/* Enlarged Preview Popup - Fixed position overlay with smooth transition */}
            <div
                className={`fixed inset-0 z-[100] flex items-center justify-center pointer-events-none transition-all duration-300 ease-out ${showPreview ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                style={{
                    backgroundColor: showPreview ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0)',
                    visibility: showPreview ? 'visible' : 'hidden'
                }}
            >
                <div
                    className={`relative max-w-md w-[85vw] transition-all duration-300 ease-out ${showPreview
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-2'
                        }`}
                >
                    {/* Preview Image with overlay inside */}
                    <div className="relative overflow-hidden rounded-xl shadow-2xl bg-[#0a0a0a]">
                        <img
                            src={post.image_url}
                            alt={post.title}
                            className="w-full h-auto max-h-[70vh] object-contain"
                        />

                        {/* Bottom Info Overlay - Positioned inside the image */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 pt-12">
                            <div className="flex items-center gap-3 max-w-full overflow-hidden">
                                {/* User Avatar - Fixed size */}
                                <div className="shrink-0">
                                    {post.user.profile_picture_url ? (
                                        <img
                                            src={post.user.profile_picture_url}
                                            alt={post.user.username}
                                            className="h-9 w-9 rounded-full object-cover ring-2 ring-white/20"
                                        />
                                    ) : (
                                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-2 ring-white/20" />
                                    )}
                                </div>
                                {/* User Info - Properly constrained */}
                                <div className="min-w-0 flex-1 overflow-hidden">
                                    <p className="text-sm font-medium text-white truncate max-w-full">
                                        @{post.user.username}
                                    </p>
                                    <p className="text-xs text-gray-300 truncate max-w-full">
                                        {post.title}
                                    </p>
                                </div>
                            </div>

                            {/* Model Badge & Stats */}
                            <div className="mt-3 flex items-center justify-between">
                                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                                    {post.ai_tool}
                                </span>
                                <div className="flex items-center gap-3 text-gray-300">
                                    <span className="flex items-center gap-1">
                                        <HeartIcon filled={post.is_liked} className={`h-3.5 w-3.5 ${post.is_liked ? "text-red-500" : ""}`} />
                                        <span className="text-xs">{post.likes_count}</span>
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <CommentIcon className="h-3.5 w-3.5" />
                                        <span className="text-xs">{post.comments_count}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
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

    const handleLike = async (postId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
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
        <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold text-white">Feed</h1>
                <div className="flex items-center gap-2">
                    <div className="flex rounded-lg bg-white/5 p-0.5">
                        {(["all", "following"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-all duration-200 ${filter === f
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                    }`}
                            >
                                {f === "all" ? "For You" : "Following"}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <PostGridSkeleton count={8} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-4 rounded-full bg-white/5 p-4">
                        <PlusIcon />
                    </div>
                    <p className="text-sm text-gray-500">No posts yet. Be the first to share!</p>
                    <Link href="/create" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#A7F175] px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#95d966]">
                        <PlusIcon />
                        Create Post
                    </Link>
                </div>
            ) : (
                <>
                    {/* Compact Grid - More columns, smaller cards */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {posts.map((post) => (
                            <PostCard key={post.id} post={post} onLike={handleLike} />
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
