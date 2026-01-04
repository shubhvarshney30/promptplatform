"use client";

import { useState } from "react";
import type { Comment } from "@/types/comment";
import { CommentForm } from "./CommentForm";

interface CommentSectionProps {
    postId: string;
    comments: Comment[];
    commentsCount: number;
    onAddComment?: (content: string) => void;
}

export function CommentSection({
    postId,
    comments,
    commentsCount,
    onAddComment,
}: CommentSectionProps) {
    const [localComments, setLocalComments] = useState(comments);

    const handleAddComment = (content: string) => {
        const newComment: Comment = {
            id: `temp_${Date.now()}`,
            post_id: postId,
            user_id: "current_user",
            content,
            is_edited: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            user: {
                id: "current_user",
                username: "you",
                email: "",
                created_at: "",
                updated_at: "",
                is_creator: false,
                is_active: true,
            },
        };
        setLocalComments((prev) => [newComment, ...prev]);
        onAddComment?.(content);
    };

    return (
        <div className="space-y-6">
            <h2 className="font-semibold text-gray-900 dark:text-white">
                Comments ({commentsCount})
            </h2>

            {/* Add Comment */}
            <CommentForm onSubmit={handleAddComment} />

            {/* Comments List */}
            <div className="space-y-4">
                {localComments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                        <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400" />
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900 dark:text-white">
                                    @{comment.user?.username}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {new Date(comment.created_at).toLocaleDateString()}
                                </span>
                                {comment.is_edited && (
                                    <span className="text-xs text-gray-400">(edited)</span>
                                )}
                            </div>
                            <p className="mt-1 text-gray-700 dark:text-gray-300">
                                {comment.content}
                            </p>
                        </div>
                    </div>
                ))}

                {localComments.length === 0 && (
                    <p className="py-4 text-center text-gray-500 dark:text-gray-400">
                        No comments yet. Be the first to comment!
                    </p>
                )}
            </div>
        </div>
    );
}
