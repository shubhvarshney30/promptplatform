"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { PostGridSkeleton } from "@/components/ui/Loader";

// Instagram-style batch sizes
const INITIAL_BATCH_SIZE = 24; // 6 rows in masonry
const LOAD_MORE_BATCH_SIZE = 16; // 4 more rows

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

// Masonry Post Card - Shows original image aspect ratio
function MasonryPostCard({ post, onLike }: { post: Post; onLike: (id: string, e: React.MouseEvent) => void }) {
    const [showPreview, setShowPreview] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleMouseEnter = () => {
        hoverTimeoutRef.current = setTimeout(() => {
            setShowPreview(true);
        }, 800);
    };

    const handleMouseLeave = () => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
        setShowPreview(false);
    };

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
                href={`/post/${post.id}`}
                className="group relative block cursor-pointer overflow-hidden rounded-lg mb-3 break-inside-avoid"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {/* Image with natural aspect ratio */}
                <div className="relative overflow-hidden rounded-lg bg-white/[0.02]">
                    {!imageLoaded && (
                        <div className="absolute inset-0 animate-pulse bg-white/5" />
                    )}
                    <img
                        src={post.thumbnail_url || post.image_url}
                        alt={post.title}
                        className={`w-full h-auto block transition-all duration-300 group-hover:scale-[1.02] ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                        loading="lazy"
                        onLoad={() => setImageLoaded(true)}
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-black/50 via-transparent to-black/70 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        {/* Top - AI Tool Badge */}
                        <div className="p-2.5">
                            <span className="inline-flex items-center rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                                {post.ai_tool}
                            </span>
                        </div>

                        {/* Bottom - User & Stats */}
                        <div className="p-2.5">
                            <div className="flex items-center justify-between">
                                {/* User */}
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    {post.user.profile_picture_url ? (
                                        <img
                                            src={post.user.profile_picture_url}
                                            alt={post.user.username}
                                            className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-white/30"
                                        />
                                    ) : (
                                        <div className="h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-1 ring-white/30" />
                                    )}
                                    <span className="text-xs font-medium text-white truncate">
                                        @{post.user.username}
                                    </span>
                                </div>

                                {/* Stats */}
                                <div className="flex items-center gap-2.5 text-white/90">
                                    <button
                                        onClick={(e) => onLike(post.id, e)}
                                        className="flex items-center gap-1 cursor-pointer hover:scale-110 transition-transform"
                                    >
                                        <HeartIcon filled={post.is_liked} className={post.is_liked ? "text-red-500" : ""} />
                                        <span className="text-[11px] font-medium">{post.likes_count}</span>
                                    </button>
                                    <div className="flex items-center gap-1">
                                        <CommentIcon />
                                        <span className="text-[11px] font-medium">{post.comments_count}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>

            {/* Enlarged Preview Popup */}
            {showPreview && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
                    style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
                >
                    <div className="relative max-w-lg w-[90vw] animate-fade-in-up">
                        <div className="relative overflow-hidden rounded-xl shadow-2xl bg-[#0a0a0a]">
                            <img
                                src={post.image_url}
                                alt={post.title}
                                className="w-full h-auto max-h-[75vh] object-contain"
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 pt-10">
                                <div className="flex items-center gap-3">
                                    {post.user.profile_picture_url ? (
                                        <img
                                            src={post.user.profile_picture_url}
                                            alt={post.user.username}
                                            className="h-8 w-8 rounded-full object-cover ring-2 ring-white/20"
                                        />
                                    ) : (
                                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-2 ring-white/20" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-white truncate">@{post.user.username}</p>
                                        <p className="text-xs text-gray-400 truncate">{post.title}</p>
                                    </div>
                                </div>
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
                                        {post.ai_tool}
                                    </span>
                                    <div className="flex items-center gap-3 text-gray-300">
                                        <span className="flex items-center gap-1 text-xs">
                                            <HeartIcon filled={post.is_liked} className={post.is_liked ? "text-red-500" : ""} />
                                            {post.likes_count}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs">
                                            <CommentIcon /> {post.comments_count}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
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

    // Refs for Instagram-style infinite scroll
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const isLoadingRef = useRef(false);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const cursorRef = useRef<string | null>(null);
    const filterRef = useRef<"all" | "following">("all");

    // Keep refs in sync with state
    useEffect(() => {
        cursorRef.current = cursor;
    }, [cursor]);

    useEffect(() => {
        filterRef.current = filter;
    }, [filter]);

    // Fetch posts with debouncing - uses refs to avoid stale closures
    const fetchPosts = useCallback(async (reset = false) => {
        // Prevent concurrent requests
        if (isLoadingRef.current && !reset) return;

        try {
            isLoadingRef.current = true;

            if (reset) {
                setLoading(true);
                setPosts([]);
                cursorRef.current = null;
            } else {
                setLoadingMore(true);
            }

            const params = new URLSearchParams({
                limit: reset ? String(INITIAL_BATCH_SIZE) : String(LOAD_MORE_BATCH_SIZE),
                type: filterRef.current === "following" ? "following" : "home",
            });

            // Use ref for cursor to get latest value
            const currentCursor = cursorRef.current;
            if (currentCursor && !reset) {
                params.set("cursor", currentCursor);
            }

            const res = await fetch(`/api/posts?${params}`);
            const data = await res.json();

            if (data.success) {
                if (reset) {
                    setPosts(data.data);
                } else {
                    // Deduplicate posts
                    setPosts((prev) => {
                        const existingIds = new Set(prev.map(p => p.id));
                        const newPosts = data.data.filter((p: Post) => !existingIds.has(p.id));
                        return [...prev, ...newPosts];
                    });
                }

                // Update both state and ref
                setCursor(data.meta.cursor);
                cursorRef.current = data.meta.cursor;
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Failed to fetch posts:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            isLoadingRef.current = false;
        }
    }, []); // No dependencies - uses refs for mutable values

    // Debounced load more function (300ms delay as per Instagram)
    const loadMore = useCallback(() => {
        if (!hasMore || isLoadingRef.current) return;

        // Clear existing timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Debounce: wait 300ms after scroll stops
        debounceTimerRef.current = setTimeout(() => {
            fetchPosts();
        }, 300);
    }, [hasMore, fetchPosts]);

    // Initial load and filter change
    useEffect(() => {
        fetchPosts(true);
    }, [filter, fetchPosts]);

    // Intersection Observer for infinite scroll
    useEffect(() => {
        const target = loadMoreRef.current;
        if (!target || loading) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && hasMore && !isLoadingRef.current) {
                    loadMore();
                }
            },
            {
                // Trigger when within 500px of the bottom (2-3 rows)
                rootMargin: "500px",
                threshold: 0,
            }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [loading, hasMore, loadMore]);

    // Cleanup debounce timer
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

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
        <div className="space-y-5">
            {/* Header with Filter */}
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold text-white">Feed</h1>
                <div className="flex items-center gap-2">
                    <div className="flex rounded-lg bg-white/5 p-0.5">
                        {(["all", "following"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200 ${filter === f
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
                <PostGridSkeleton count={12} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="mb-4 rounded-full bg-white/5 p-5">
                        <PlusIcon />
                    </div>
                    <p className="text-gray-500">No posts yet. Be the first to share!</p>
                    <Link href="/create" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#A7F175] px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#95d966]">
                        <PlusIcon />
                        Create Post
                    </Link>
                </div>
            ) : (
                <>
                    {/* Masonry Grid using CSS Columns */}
                    <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3">
                        {posts.map((post) => (
                            <MasonryPostCard key={post.id} post={post} onLike={handleLike} />
                        ))}
                    </div>

                    {/* Intersection Observer Target - Hidden sentinel element */}
                    <div ref={loadMoreRef} className="h-1" />

                    {/* Loading indicator for infinite scroll */}
                    {loadingMore && (
                        <div className="flex justify-center py-4">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                        </div>
                    )}

                    {/* End of posts indicator */}
                    {!hasMore && posts.length > 0 && (
                        <div className="py-6 text-center text-sm text-gray-600">
                            You&apos;ve seen all posts
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
