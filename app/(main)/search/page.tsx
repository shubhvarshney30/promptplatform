"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, Suspense } from "react";
import { PostGridSkeleton } from "@/components/ui/Loader";
import { SearchIcon, HeartIcon } from "@/components/ui/Icons";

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

function SearchContent() {
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";

    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(false);
    const [cursor, setCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const fetchResults = useCallback(async (reset = false) => {
        if (!query || query.length < 2) return;

        try {
            if (reset) {
                setLoading(true);
                setPosts([]);
            } else {
                setLoadingMore(true);
            }

            const params = new URLSearchParams({
                q: query,
                limit: "20",
            });

            if (cursor && !reset) {
                params.set("cursor", cursor);
            }

            const res = await fetch(`/api/search?${params}`);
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
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [query, cursor]);

    useEffect(() => {
        setCursor(null);
        fetchResults(true);
    }, [query]);

    return (
        <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center gap-2">
                <SearchIcon className="h-5 w-5 text-gray-400" />
                <h1 className="text-lg font-semibold text-white">Search</h1>
            </div>

            {query && (
                <p className="text-xs text-gray-500">
                    Results for &quot;<span className="text-white">{query}</span>&quot;
                </p>
            )}

            {/* Results */}
            {!query ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-4">
                        <SearchIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-500">Enter a search term to find prompts</p>
                </div>
            ) : loading ? (
                <PostGridSkeleton count={8} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-4">
                        <SearchIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-500">No results for &quot;{query}&quot;</p>
                    <p className="mt-1 text-xs text-gray-600">Try different keywords</p>
                </div>
            ) : (
                <>
                    {/* Compact Grid */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {posts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group relative cursor-pointer overflow-hidden rounded-lg"
                            >
                                <div className="aspect-square overflow-hidden">
                                    <img
                                        src={post.thumbnail_url || post.image_url}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                </div>

                                {/* Hover Overlay */}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                    <div className="flex items-center gap-1 text-white">
                                        <HeartIcon filled className="h-4 w-4" />
                                        <span className="text-sm font-medium">{post.likes_count}</span>
                                    </div>
                                </div>

                                {/* AI Tool Badge */}
                                <div className="absolute left-1.5 top-1.5">
                                    <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white/80 backdrop-blur-sm">
                                        {post.ai_tool}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Compact Load More */}
                    {hasMore && (
                        <div className="flex justify-center pt-2">
                            <button
                                onClick={() => fetchResults()}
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

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                    <div className="h-6 w-24 animate-pulse rounded bg-white/10" />
                </div>
                <PostGridSkeleton count={8} />
            </div>
        }>
            <SearchContent />
        </Suspense>
    );
}
