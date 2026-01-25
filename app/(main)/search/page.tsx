"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, Suspense } from "react";
import { PostGridSkeleton, Loader } from "@/components/ui/Loader";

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
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    Search Results
                </h1>
                {query && (
                    <p className="mt-2 text-gray-500">
                        Showing results for &quot;<span className="text-white">{query}</span>&quot;
                    </p>
                )}
            </div>

            {/* Results */}
            {!query ? (
                <div className="py-12 text-center">
                    <div className="text-5xl">🔍</div>
                    <p className="mt-4 text-gray-500">Enter a search term to find prompts</p>
                </div>
            ) : loading ? (
                <PostGridSkeleton count={6} />
            ) : posts.length === 0 ? (
                <div className="py-12 text-center">
                    <div className="text-5xl">😕</div>
                    <p className="mt-4 text-gray-500">No results found for &quot;{query}&quot;</p>
                    <p className="mt-2 text-sm text-gray-600">Try different keywords or check your spelling</p>
                </div>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10"
                            >
                                <div className="aspect-[3/4] overflow-hidden">
                                    <img
                                        src={post.thumbnail_url || post.image_url}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                </div>
                                <div className="p-3">
                                    <h3 className="line-clamp-1 text-sm font-medium text-white group-hover:text-[#A7F175]">
                                        {post.title}
                                    </h3>
                                    <div className="mt-1 flex items-center justify-between">
                                        <span className="text-xs text-gray-500">@{post.user.username}</span>
                                        <span className="text-xs text-gray-500">❤️ {post.likes_count}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Load More */}
                    {hasMore && (
                        <div className="flex justify-center pt-4">
                            <button
                                onClick={() => fetchResults()}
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

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="space-y-6">
                <div className="h-8 w-48 rounded bg-white/10 animate-pulse" />
                <PostGridSkeleton count={6} />
            </div>
        }>
            <SearchContent />
        </Suspense>
    );
}
