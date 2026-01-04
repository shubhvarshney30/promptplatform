import Link from "next/link";
import type { Post } from "@/types/post";

interface PostCardProps {
    post: Post;
}

export function PostCard({ post }: PostCardProps) {
    return (
        <article className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            {/* Image */}
            <Link href={`/post/${post.id}`}>
                <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900">
                    {post.image_url && (
                        <img
                            src={post.image_url}
                            alt={post.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                        />
                    )}
                </div>
            </Link>

            {/* Content */}
            <div className="p-4">
                {/* Author */}
                <div className="mb-3 flex items-center gap-3">
                    <Link
                        href={`/profile/${post.user?.username}`}
                        className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400"
                    />
                    <div className="flex-1 min-w-0">
                        <Link
                            href={`/profile/${post.user?.username}`}
                            className="text-sm font-medium text-gray-900 hover:text-indigo-600 dark:text-white"
                        >
                            @{post.user?.username || "unknown"}
                        </Link>
                    </div>
                </div>

                {/* Title */}
                <Link href={`/post/${post.id}`}>
                    <h2 className="mb-2 line-clamp-2 font-semibold text-gray-900 hover:text-indigo-600 dark:text-white">
                        {post.title}
                    </h2>
                </Link>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                        {post.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Engagement */}
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <button className="flex items-center gap-1 hover:text-red-500">
                        ❤️ {post.likes_count}
                    </button>
                    <button className="flex items-center gap-1 hover:text-blue-500">
                        💬 {post.comments_count}
                    </button>
                    <button className="flex items-center gap-1 hover:text-yellow-500">
                        🔖 {post.saves_count}
                    </button>
                    <span className="ml-auto text-xs">
                        {post.ai_tool}
                    </span>
                </div>
            </div>
        </article>
    );
}
