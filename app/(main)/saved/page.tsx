"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PostGridSkeleton } from "@/components/ui/Loader";
import { BookmarkIcon, XIcon, HeartIcon } from "@/components/ui/Icons";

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

    useEffect(() => {
        async function fetchSaved() {
            try {
                setLoading(true);

                const meRes = await fetch("/api/users/me");
                const meData = await meRes.json();

                if (!meData.success) {
                    router.push("/login");
                    return;
                }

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

    const handleUnsave = async (postId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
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

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <BookmarkIcon filled className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Saved</h1>
                </div>
                <PostGridSkeleton count={8} />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <BookmarkIcon filled className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Saved</h1>
                    <span className="text-xs text-gray-500">{posts.length} items</span>
                </div>
            </div>

            {/* Saved Grid - Compact */}
            {posts.length > 0 ? (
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
                                <button
                                    onClick={(e) => handleUnsave(post.id, e)}
                                    className="flex cursor-pointer items-center gap-1 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/30"
                                >
                                    <XIcon className="h-3 w-3" />
                                    Remove
                                </button>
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
            ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-4">
                        <BookmarkIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <h2 className="text-sm font-medium text-white">No saved posts yet</h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Save prompts you love to view them later
                    </p>
                    <Link
                        href="/explore"
                        className="mt-4 cursor-pointer rounded-lg bg-[#A7F175] px-4 py-2 text-xs font-medium text-black transition-colors hover:bg-[#95d966]"
                    >
                        Explore prompts
                    </Link>
                </div>
            )}
        </div>
    );
}
