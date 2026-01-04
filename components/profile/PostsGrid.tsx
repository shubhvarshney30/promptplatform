import Link from "next/link";
import type { Post } from "@/types/post";

interface PostsGridProps {
    posts: Post[];
    isLoading?: boolean;
}

export function PostsGrid({ posts, isLoading = false }: PostsGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="aspect-square animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"
                    />
                ))}
            </div>
        );
    }

    if (posts.length === 0) {
        return (
            <div className="py-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">No posts yet</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {posts.map((post) => (
                <Link
                    key={post.id}
                    href={`/post/${post.id}`}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900"
                >
                    {post.image_url && (
                        <img
                            src={post.image_url}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                            loading="lazy"
                        />
                    )}

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                        <div className="flex gap-4 text-white">
                            <span className="flex items-center gap-1">
                                ❤️ {post.likes_count}
                            </span>
                            <span className="flex items-center gap-1">
                                💬 {post.comments_count}
                            </span>
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
}
