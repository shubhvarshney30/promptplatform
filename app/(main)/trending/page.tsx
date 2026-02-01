"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { PostGridSkeleton } from "@/components/ui/Loader";

// Instagram-style batch sizes
const INITIAL_BATCH_SIZE = 24;
const LOAD_MORE_BATCH_SIZE = 16;

// SVG Icons
const FireIcon = ({ className = "" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`h-5 w-5 ${className}`}>
        <path fillRule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.545 3.75 3.75 0 013.255 3.717z" clipRule="evenodd" />
    </svg>
);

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

const EyeIcon = ({ className = "" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`h-4 w-4 ${className}`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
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
    views_count: number;
    is_liked: boolean;
    virality_score?: number;
    user: {
        id: string;
        username: string;
        profile_picture_url: string | null;
    };
}

// Calculate virality score (likes + comments * 2 + views * 0.1)
function calculateViralityScore(post: Post): number {
    return (post.likes_count * 1) + (post.comments_count * 2) + (post.views_count * 0.1);
}

// Masonry Post Card with Virality Badge
function TrendingPostCard({ post, rank, onLike }: { post: Post; rank: number; onLike: (id: string, e: React.MouseEvent) => void }) {
    const [imageLoaded, setImageLoaded] = useState(false);

    const viralityScore = calculateViralityScore(post);

    return (
        <Link
            href={`/post/${post.id}`}
            className="group relative block cursor-pointer overflow-hidden rounded-lg mb-3 break-inside-avoid"
        >
            {/* Rank Badge - Top Left */}
            <div className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-xs font-bold text-white shadow-lg">
                {rank}
            </div>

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
                    {/* Top - AI Tool Badge + Virality */}
                    <div className="flex items-center justify-between p-2.5">
                        <span className="inline-flex items-center rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                            {post.ai_tool}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-500/80 to-red-500/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                            <FireIcon className="h-3 w-3" />
                            {viralityScore.toFixed(0)}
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
                            <div className="flex items-center gap-2 text-white/90">
                                <button
                                    onClick={(e) => onLike(post.id, e)}
                                    className="flex items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform"
                                >
                                    <HeartIcon filled={post.is_liked} className={post.is_liked ? "text-red-500" : ""} />
                                    <span className="text-[10px] font-medium">{post.likes_count}</span>
                                </button>
                                <div className="flex items-center gap-0.5">
                                    <CommentIcon />
                                    <span className="text-[10px] font-medium">{post.comments_count}</span>
                                </div>
                                <div className="flex items-center gap-0.5">
                                    <EyeIcon />
                                    <span className="text-[10px] font-medium">{post.views_count}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}

export default function TrendingPage() {
    const [timeFilter, setTimeFilter] = useState<"today" | "week" | "month" | "all">("week");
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
    const timeFilterRef = useRef<"today" | "week" | "month" | "all">("week");

    // Keep refs in sync
    useEffect(() => {
        cursorRef.current = cursor;
    }, [cursor]);

    useEffect(() => {
        timeFilterRef.current = timeFilter;
    }, [timeFilter]);

    // Sort posts by virality score client-side
    const sortByVirality = (postsToSort: Post[]): Post[] => {
        return [...postsToSort].sort((a, b) => {
            const scoreA = calculateViralityScore(a);
            const scoreB = calculateViralityScore(b);
            return scoreB - scoreA;
        });
    };

    // Fetch posts with debouncing
    const fetchPosts = useCallback(async (reset = false) => {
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
                type: "trending",
                timeRange: timeFilterRef.current,
                limit: reset ? String(INITIAL_BATCH_SIZE) : String(LOAD_MORE_BATCH_SIZE),
            });

            const currentCursor = cursorRef.current;
            if (currentCursor && !reset) {
                params.set("cursor", currentCursor);
            }

            const res = await fetch(`/api/posts?${params}`);
            const data = await res.json();

            if (data.success) {
                // Sort by virality score
                const sortedPosts = sortByVirality(data.data);

                if (reset) {
                    setPosts(sortedPosts);
                } else {
                    setPosts((prev) => {
                        const existingIds = new Set(prev.map(p => p.id));
                        const newPosts = sortedPosts.filter((p: Post) => !existingIds.has(p.id));
                        // Re-sort combined list
                        return sortByVirality([...prev, ...newPosts]);
                    });
                }

                setCursor(data.meta.cursor);
                cursorRef.current = data.meta.cursor;
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Failed to fetch trending:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            isLoadingRef.current = false;
        }
    }, []);

    // Debounced load more
    const loadMore = useCallback(() => {
        if (!hasMore || isLoadingRef.current) return;

        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            fetchPosts();
        }, 300);
    }, [hasMore, fetchPosts]);

    // Initial load and filter change
    useEffect(() => {
        fetchPosts(true);
    }, [timeFilter, fetchPosts]);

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
                rootMargin: "500px",
                threshold: 0,
            }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [loading, hasMore, loadMore]);

    // Cleanup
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
            {/* Header with Time Filter */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FireIcon className="h-5 w-5 text-orange-400" />
                    <h1 className="text-xl font-semibold text-white">Trending</h1>
                </div>
                <div className="flex rounded-lg bg-white/5 p-0.5">
                    {(["today", "week", "month", "all"] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTimeFilter(t)}
                            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-all duration-200 ${timeFilter === t
                                ? "bg-white/10 text-white"
                                : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {t === "all" ? "All Time" : t === "today" ? "Today" : t === "week" ? "This Week" : "This Month"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <PostGridSkeleton count={12} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="mb-4 rounded-full bg-white/5 p-5">
                        <FireIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-gray-500">No trending posts for this period</p>
                    <p className="mt-1 text-sm text-gray-600">Try a different time range</p>
                </div>
            ) : (
                <>
                    {/* Masonry Grid - Same as Feed */}
                    <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3">
                        {posts.map((post, index) => (
                            <TrendingPostCard
                                key={post.id}
                                post={post}
                                rank={index + 1}
                                onLike={handleLike}
                            />
                        ))}
                    </div>

                    {/* Intersection Observer Target */}
                    <div ref={loadMoreRef} className="h-1" />

                    {/* Loading indicator */}
                    {loadingMore && (
                        <div className="flex justify-center py-4">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-orange-500" />
                        </div>
                    )}

                    {/* End indicator */}
                    {!hasMore && posts.length > 0 && (
                        <div className="py-6 text-center text-sm text-gray-600">
                            You&apos;ve seen all trending posts
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
