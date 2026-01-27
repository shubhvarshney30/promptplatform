"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader, CommentSkeleton } from "@/components/ui/Loader";
import { ImageCarousel } from "@/components/ui/ImageCarousel";

interface PostImage {
    id: string;
    image_url: string;
    thumbnail_url?: string;
    image_width?: number;
    image_height?: number;
    display_order: number;
}

interface Post {
    id: string;
    title: string;
    description?: string;
    image_url: string;
    prompt_text: string;
    negative_prompt?: string;
    ai_tool: string;
    model_version?: string;
    category?: string;
    tags: string[];
    likes_count: number;
    comments_count: number;
    saves_count: number;
    views_count: number;
    created_at: string;
    is_liked: boolean;
    is_saved: boolean;
    is_owner: boolean;
    images?: PostImage[];
    images_count?: number;
    user: {
        id: string;
        username: string;
        profile_picture_url: string | null;
        bio?: string;
        followers_count: number;
        is_following: boolean;
    };
}

interface Comment {
    id: string;
    content: string;
    is_edited: boolean;
    created_at: string;
    user: {
        id: string;
        username: string;
        profile_picture_url: string | null;
    };
    replies?: Comment[];
}

export default function PostDetailPage() {
    const params = useParams();
    const router = useRouter();
    const postId = params.id as string;

    const [post, setPost] = useState<Post | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [newComment, setNewComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Fetch post
    useEffect(() => {
        async function fetchPost() {
            try {
                const res = await fetch(`/api/posts/${postId}`);
                const data = await res.json();

                if (data.success) {
                    setPost(data.data);
                } else {
                    router.push("/feed");
                }
            } catch (error) {
                console.error("Failed to fetch post:", error);
                router.push("/feed");
            } finally {
                setLoading(false);
            }
        }

        fetchPost();
    }, [postId, router]);

    // Fetch comments
    useEffect(() => {
        async function fetchComments() {
            try {
                const res = await fetch(`/api/comments?postId=${postId}`);
                const data = await res.json();

                if (data.success) {
                    setComments(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch comments:", error);
            }
        }

        if (postId) {
            fetchComments();
        }
    }, [postId]);

    const handleCopy = async () => {
        if (!post) return;
        await navigator.clipboard.writeText(post.prompt_text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleLike = async () => {
        if (!post) return;
        try {
            const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setPost({
                    ...post,
                    is_liked: data.data.is_liked,
                    likes_count: data.data.likes_count,
                });
            }
        } catch (error) {
            console.error("Like failed:", error);
        }
    };

    const handleSave = async () => {
        if (!post) return;
        try {
            const res = await fetch(`/api/posts/${postId}/save`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setPost({
                    ...post,
                    is_saved: data.data.is_saved,
                    saves_count: data.data.saves_count,
                });
            }
        } catch (error) {
            console.error("Save failed:", error);
        }
    };

    const handleFollow = async () => {
        if (!post) return;
        try {
            const res = await fetch(`/api/users/${post.user.username}/follow`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setPost({
                    ...post,
                    user: {
                        ...post.user,
                        is_following: data.data.is_following,
                        followers_count: data.data.followers_count,
                    },
                });
            }
        } catch (error) {
            console.error("Follow failed:", error);
        }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || submitting) return;

        try {
            setSubmitting(true);
            const res = await fetch("/api/comments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ postId, content: newComment }),
            });
            const data = await res.json();

            if (data.success) {
                setComments([data.data, ...comments]);
                setNewComment("");
                if (post) {
                    setPost({ ...post, comments_count: post.comments_count + 1 });
                }
            }
        } catch (error) {
            console.error("Comment failed:", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!post || deleting) return;

        try {
            setDeleting(true);
            const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
            const data = await res.json();

            if (data.success) {
                router.push("/feed");
            } else {
                alert(data.error?.message || "Failed to delete post");
            }
        } catch (error) {
            console.error("Delete failed:", error);
            alert("Failed to delete post");
        } finally {
            setDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="h-6 w-24 rounded bg-white/10 animate-pulse" />
                <div className="grid gap-8 lg:grid-cols-2">
                    <div className="aspect-video rounded-2xl bg-white/10 animate-pulse" />
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="h-12 w-12 rounded-full bg-white/10 animate-pulse" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 w-32 rounded bg-white/10 animate-pulse" />
                                <div className="h-3 w-24 rounded bg-white/10 animate-pulse" />
                            </div>
                        </div>
                        <div className="h-8 w-3/4 rounded bg-white/10 animate-pulse" />
                        <div className="h-4 w-full rounded bg-white/10 animate-pulse" />
                    </div>
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="text-center py-16">
                <p className="text-gray-500">Post not found</p>
                <Link href="/feed" className="btn-primary mt-4 inline-block">
                    Back to Feed
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Back Link */}
            <Link href="/feed" className="inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-white">
                ← Back to feed
            </Link>

            {/* Main Content */}
            <div className="grid gap-8 lg:grid-cols-2">
                {/* Image Carousel */}
                <div className="overflow-hidden rounded-2xl">
                    {post.images && post.images.length > 1 ? (
                        <ImageCarousel images={post.images} />
                    ) : (
                        <img
                            src={post.image_url}
                            alt={post.title}
                            className="w-full object-cover"
                        />
                    )}
                </div>

                {/* Details */}
                <div className="space-y-6">
                    {/* Author */}
                    <div className="flex items-center gap-4">
                        {post.user.profile_picture_url ? (
                            <img
                                src={post.user.profile_picture_url}
                                alt={post.user.username}
                                className="h-12 w-12 rounded-full object-cover"
                            />
                        ) : (
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                        )}
                        <div className="flex-1">
                            <Link
                                href={`/profile/${post.user.username}`}
                                className="font-medium text-white hover:text-[#A7F175]"
                            >
                                @{post.user.username}
                            </Link>
                            <p className="text-sm text-gray-500">
                                {(post.user.followers_count || 0).toLocaleString()} followers
                            </p>
                        </div>
                        {!post.is_owner && (
                            <button
                                onClick={handleFollow}
                                className={post.user.is_following ? "btn-secondary" : "btn-primary"}
                            >
                                {post.user.is_following ? "Following" : "Follow"}
                            </button>
                        )}
                    </div>

                    {/* Title & Description */}
                    <div>
                        <h1 className="text-xl font-bold text-white md:text-2xl">
                            {post.title}
                        </h1>
                        {post.description && (
                            <p className="mt-2 text-gray-400">{post.description}</p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleLike}
                            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${post.is_liked
                                ? "bg-red-500/10 text-red-400"
                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                        >
                            {post.is_liked ? "❤️" : "🤍"} {post.likes_count}
                        </button>
                        <button className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-gray-400">
                            💬 {post.comments_count}
                        </button>
                        <button
                            onClick={handleSave}
                            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${post.is_saved
                                ? "bg-[#A7F175]/10 text-[#A7F175]"
                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                        >
                            🔖 {post.saves_count}
                        </button>

                        {/* Delete button for post owner */}
                        {post.is_owner && (
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="flex items-center gap-2 rounded-full bg-red-500/10 px-4 py-2 text-red-400 transition-colors hover:bg-red-500/20"
                            >
                                🗑️ Delete
                            </button>
                        )}
                    </div>

                    {/* Delete Confirmation Modal */}
                    {showDeleteConfirm && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                            <div className="glass-card max-w-md p-6 text-center">
                                <div className="text-4xl mb-4">⚠️</div>
                                <h3 className="text-xl font-bold text-white mb-2">Delete Post?</h3>
                                <p className="text-gray-400 mb-6">
                                    Are you sure you want to delete this post? This action cannot be undone.
                                </p>
                                <div className="flex gap-3 justify-center">
                                    <button
                                        onClick={() => setShowDeleteConfirm(false)}
                                        className="btn-secondary px-6"
                                        disabled={deleting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={deleting}
                                        className="rounded-full bg-red-500 px-6 py-2.5 font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                                    >
                                        {deleting ? "Deleting..." : "Delete"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Prompt */}
                    <div className="glass-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-semibold text-white">📝 The Prompt</h2>
                            <button
                                onClick={handleCopy}
                                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-white/20"
                            >
                                {copied ? "✓ Copied!" : "📋 Copy"}
                            </button>
                        </div>
                        <p className="font-mono text-sm leading-relaxed text-gray-300">
                            {post.prompt_text}
                        </p>
                        {post.negative_prompt && (
                            <div className="mt-4 border-t border-white/10 pt-4">
                                <p className="text-xs text-gray-500">Negative prompt:</p>
                                <p className="mt-1 font-mono text-sm text-gray-500">
                                    {post.negative_prompt}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3">
                        <span className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400">
                            🤖 {post.ai_tool} {post.model_version}
                        </span>
                        {post.category && (
                            <span className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400">
                                📂 {post.category}
                            </span>
                        )}
                        <span className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400">
                            👁️ {(post.views_count || 0).toLocaleString()} views
                        </span>
                    </div>

                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {post.tags.map((tag) => (
                                <Link
                                    key={tag}
                                    href={`/search?q=${encodeURIComponent(tag)}`}
                                    className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-500 transition-colors hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                                >
                                    #{tag}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Comments */}
            <div className="glass-card p-6">
                <h2 className="mb-6 font-semibold text-white">
                    Comments ({post.comments_count})
                </h2>

                {/* Add Comment */}
                <form onSubmit={handleComment} className="mb-6 flex gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                    <div className="flex flex-1 gap-2">
                        <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={!newComment.trim() || submitting}
                            className="btn-primary px-4 disabled:opacity-50"
                        >
                            {submitting ? "..." : "Post"}
                        </button>
                    </div>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                    {comments.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No comments yet. Be the first!</p>
                    ) : (
                        comments.map((c) => (
                            <div key={c.id} className="flex gap-3">
                                {c.user.profile_picture_url ? (
                                    <img
                                        src={c.user.profile_picture_url}
                                        alt={c.user.username}
                                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="h-8 w-8 shrink-0 rounded-full bg-white/10" />
                                )}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/profile/${c.user.username}`}
                                            className="text-sm font-medium text-white hover:text-[#A7F175]"
                                        >
                                            @{c.user.username}
                                        </Link>
                                        <span className="text-xs text-gray-600">
                                            {new Date(c.created_at).toLocaleDateString()}
                                        </span>
                                        {c.is_edited && (
                                            <span className="text-xs text-gray-600">(edited)</span>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-gray-400">{c.content}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
