"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { PostGridSkeleton } from "@/components/ui/Loader";

interface SavedPost {
    id: string;
    post_id: string;
    created_at: string;
    posts: {
        id: string;
        title: string;
        image_url: string;
        thumbnail_url?: string;
        ai_tool: string;
        user_id: string;
        users: {
            username: string;
        };
    };
}

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    ai_tool: string;
    username: string;
}

export default function SavedPage() {
    const router = useRouter();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<"recent" | "oldest">("recent");

    useEffect(() => {
        async function fetchSaved() {
            try {
                setLoading(true);

                // First check if user is authenticated
                const meRes = await fetch("/api/users/me");
                const meData = await meRes.json();

                if (!meData.success) {
                    router.push("/login");
                    return;
                }

                // Fetch saved posts
                const res = await fetch("/api/posts/saved");
                const data = await res.json();

                if (data.success) {
                    setPosts(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch saved:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchSaved();
    }, [router]);

    const handleUnsave = async (postId: string) => {
        try {
            const res = await fetch(`/api/posts/${postId}/save`, { method: "POST" });
            const data = await res.json();

            if (data.success && !data.data.is_saved) {
                setPosts((prev) => prev.filter((p) => p.id !== postId));
            }
        } catch (error) {
            console.error("Unsave failed:", error);
        }
    };

    const sortedPosts = [...posts].sort((a, b) => {
        // For now just return as-is since we'd need created_at from save
        return 0;
    });

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="heading-display text-2xl text-white md:text-3xl">🔖 Saved</h1>
                        <p className="mt-1 text-gray-500">Loading...</p>
                    </div>
                </div>
                <PostGridSkeleton count={6} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="heading-display text-2xl text-white md:text-3xl">🔖 Saved</h1>
                    <p className="mt-1 text-gray-500">{posts.length} items saved</p>
                </div>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "recent" | "oldest")}
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-[#A7F175]/50 focus:outline-none"
                >
                    <option value="recent" className="bg-black">Most Recent</option>
                    <option value="oldest" className="bg-black">Oldest First</option>
                </select>
            </div>

            {/* Saved Grid */}
            {posts.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {sortedPosts.map((post) => (
                        <article
                            key={post.id}
                            className="group overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10"
                        >
                            <Link href={`/post/${post.id}`} className="block aspect-[3/4] overflow-hidden relative">
                                <img
                                    src={post.thumbnail_url || post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    loading="lazy"
                                />
                                {/* Unsave button */}
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleUnsave(post.id);
                                    }}
                                    className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/70"
                                    title="Remove from saved"
                                >
                                    ✕
                                </button>
                            </Link>
                            <div className="p-4">
                                <Link href={`/post/${post.id}`}>
                                    <h3 className="line-clamp-1 font-medium text-white group-hover:text-[#A7F175]">
                                        {post.title}
                                    </h3>
                                </Link>
                                <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
                                    <Link href={`/profile/${post.username}`} className="hover:text-gray-300">
                                        @{post.username}
                                    </Link>
                                    <span className="text-xs">{post.ai_tool}</span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center">
                    <div className="text-5xl">🔖</div>
                    <h2 className="mt-4 text-lg font-semibold text-white">No saved posts yet</h2>
                    <p className="mt-2 text-gray-500">
                        Save prompts you love to view them later
                    </p>
                    <Link href="/explore" className="btn-primary mt-6 inline-block">
                        Explore prompts
                    </Link>
                </div>
            )}
        </div>
    );
}
