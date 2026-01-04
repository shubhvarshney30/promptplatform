"use client";

import { useState } from "react";

interface PostActionsProps {
    postId: string;
    initialLiked?: boolean;
    initialSaved?: boolean;
    likesCount: number;
    commentsCount: number;
    savesCount: number;
    onLike?: (liked: boolean) => void;
    onSave?: (saved: boolean) => void;
    onComment?: () => void;
}

export function PostActions({
    postId,
    initialLiked = false,
    initialSaved = false,
    likesCount,
    commentsCount,
    savesCount,
    onLike,
    onSave,
    onComment,
}: PostActionsProps) {
    const [liked, setLiked] = useState(initialLiked);
    const [saved, setSaved] = useState(initialSaved);
    const [likes, setLikes] = useState(likesCount);
    const [saves, setSaves] = useState(savesCount);

    const handleLike = async () => {
        const newLiked = !liked;
        setLiked(newLiked);
        setLikes((prev) => (newLiked ? prev + 1 : prev - 1));
        onLike?.(newLiked);
        // TODO: API call to like/unlike
    };

    const handleSave = async () => {
        const newSaved = !saved;
        setSaved(newSaved);
        setSaves((prev) => (newSaved ? prev + 1 : prev - 1));
        onSave?.(newSaved);
        // TODO: API call to save/unsave
    };

    return (
        <div className="flex items-center gap-4">
            <button
                onClick={handleLike}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-colors ${liked
                        ? "bg-red-50 text-red-600 dark:bg-red-900/30"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                    }`}
            >
                <span className={liked ? "scale-110" : ""}>❤️</span>
                <span>{likes}</span>
            </button>

            <button
                onClick={onComment}
                className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-gray-600 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            >
                <span>💬</span>
                <span>{commentsCount}</span>
            </button>

            <button
                onClick={handleSave}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-colors ${saved
                        ? "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/30"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                    }`}
            >
                <span>🔖</span>
                <span>{saves}</span>
            </button>
        </div>
    );
}
