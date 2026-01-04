import { create } from "zustand";
import type { Post } from "@/types/post";

type FeedType = "home" | "trending" | "following";

interface FeedState {
    posts: Post[];
    feedType: FeedType;
    cursor: string | null;
    hasMore: boolean;
    isLoading: boolean;
    setPosts: (posts: Post[]) => void;
    appendPosts: (posts: Post[]) => void;
    setFeedType: (type: FeedType) => void;
    setCursor: (cursor: string | null) => void;
    setHasMore: (hasMore: boolean) => void;
    setLoading: (loading: boolean) => void;
    updatePost: (postId: string, updates: Partial<Post>) => void;
    removePost: (postId: string) => void;
    reset: () => void;
}

const initialState = {
    posts: [],
    feedType: "home" as FeedType,
    cursor: null,
    hasMore: true,
    isLoading: false,
};

export const useFeedStore = create<FeedState>((set) => ({
    ...initialState,

    setPosts: (posts) => set({ posts }),

    appendPosts: (newPosts) =>
        set((state) => ({
            posts: [...state.posts, ...newPosts],
        })),

    setFeedType: (feedType) => set({ feedType, posts: [], cursor: null, hasMore: true }),

    setCursor: (cursor) => set({ cursor }),

    setHasMore: (hasMore) => set({ hasMore }),

    setLoading: (isLoading) => set({ isLoading }),

    updatePost: (postId, updates) =>
        set((state) => ({
            posts: state.posts.map((post) =>
                post.id === postId ? { ...post, ...updates } : post
            ),
        })),

    removePost: (postId) =>
        set((state) => ({
            posts: state.posts.filter((post) => post.id !== postId),
        })),

    reset: () => set(initialState),
}));
