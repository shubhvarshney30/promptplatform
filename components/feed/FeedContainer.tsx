"use client";

import { useEffect, useRef, useCallback } from "react";
import { PostCard } from "./PostCard";
import { PostCardSkeleton } from "./PostCardSkeleton";
import { EmptyFeed } from "./EmptyFeed";
import type { Post } from "@/types/post";

interface FeedContainerProps {
    posts: Post[];
    isLoading?: boolean;
    hasMore?: boolean;
    onLoadMore?: () => void;
}

export function FeedContainer({
    posts,
    isLoading = false,
    hasMore = false,
    onLoadMore,
}: FeedContainerProps) {
    const observerRef = useRef<IntersectionObserver | null>(null);
    const loadMoreRef = useRef<HTMLDivElement>(null);

    const handleObserver = useCallback(
        (entries: IntersectionObserverEntry[]) => {
            const target = entries[0];
            if (target.isIntersecting && hasMore && !isLoading && onLoadMore) {
                onLoadMore();
            }
        },
        [hasMore, isLoading, onLoadMore]
    );

    useEffect(() => {
        const element = loadMoreRef.current;
        if (!element) return;

        observerRef.current = new IntersectionObserver(handleObserver, {
            threshold: 0.1,
        });

        observerRef.current.observe(element);

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [handleObserver]);

    if (!isLoading && posts.length === 0) {
        return <EmptyFeed />;
    }

    return (
        <div className="space-y-6">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} />
            ))}

            {/* Loading skeletons */}
            {isLoading && (
                <>
                    <PostCardSkeleton />
                    <PostCardSkeleton />
                    <PostCardSkeleton />
                </>
            )}

            {/* Load more trigger */}
            {hasMore && <div ref={loadMoreRef} className="h-10" />}

            {/* End of feed */}
            {!hasMore && posts.length > 0 && (
                <p className="py-8 text-center text-gray-500 dark:text-gray-400">
                    You've reached the end! 🎉
                </p>
            )}
        </div>
    );
}
