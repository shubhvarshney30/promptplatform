"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import { ProfileSkeleton, PostGridSkeleton } from "@/components/ui/Loader";

// SVG Icons
const HeartIcon = ({ className = "" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`h-5 w-5 ${className}`}>
        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
    </svg>
);

const CommentIcon = ({ className = "" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`h-5 w-5 ${className}`}>
        <path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.254.543a3.73 3.73 0 01-.814 1.686.75.75 0 00.44 1.223zM8.25 10.875a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM10.875 12a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875-1.125a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z" clipRule="evenodd" />
    </svg>
);

const GridIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
);

const BookmarkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
);

interface UserProfile {
    id: string;
    username: string;
    email: string;
    profile_picture_url: string | null;
    bio: string | null;
    website_url: string | null;
    twitter_handle: string | null;
    posts_count: number;
    followers_count: number;
    following_count: number;
    is_following: boolean;
    is_own_profile: boolean;
    recent_posts: Post[];
}

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    likes_count: number;
    comments_count?: number;
    is_liked?: boolean;
}

// Instagram-style batch size
const INITIAL_BATCH_SIZE = 18; // 6 rows × 3 columns
const LOAD_MORE_BATCH_SIZE = 12; // 4 rows × 3 columns

export default function ProfilePage() {
    const params = useParams();
    const username = params.username as string;

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(false);
    const [activeTab, setActiveTab] = useState<"posts" | "liked" | "saved">("posts");
    const [cursor, setCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [followLoading, setFollowLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Intersection observer for infinite scroll
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const isLoadingRef = useRef(false);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const cursorRef = useRef<string | null>(null);

    // Keep cursor ref in sync
    useEffect(() => {
        cursorRef.current = cursor;
    }, [cursor]);

    // Fetch profile with initial posts
    useEffect(() => {
        async function fetchProfile() {
            try {
                setLoading(true);
                setError(null);
                const res = await fetch(`/api/users/${username}`);
                const data = await res.json();

                if (data.success) {
                    setProfile(data.data);
                    const recentPosts = data.data.recent_posts || [];
                    setPosts(recentPosts);
                    // Set cursor from the last post
                    if (recentPosts.length > 0) {
                        const lastPost = recentPosts[recentPosts.length - 1];
                        setCursor(lastPost.created_at);
                        cursorRef.current = lastPost.created_at;
                    }
                    setHasMore(recentPosts.length >= INITIAL_BATCH_SIZE);
                } else {
                    setError(data.error?.message || "User not found");
                }
            } catch (error) {
                console.error("Failed to fetch profile:", error);
                setError("Failed to load profile");
            } finally {
                setLoading(false);
            }
        }

        if (username) {
            fetchProfile();
        }
    }, [username]);

    // Generic fetch function with debouncing - uses ref for cursor to avoid stale closure
    const fetchMorePosts = useCallback(async (endpoint: string, reset = false) => {
        // Prevent concurrent requests
        if (isLoadingRef.current) return;

        try {
            isLoadingRef.current = true;
            setLoadingPosts(true);

            const params = new URLSearchParams({
                limit: reset ? String(INITIAL_BATCH_SIZE) : String(LOAD_MORE_BATCH_SIZE)
            });

            // Use ref for cursor to get latest value
            const currentCursor = cursorRef.current;
            if (currentCursor && !reset) {
                params.set("cursor", currentCursor);
            }

            const res = await fetch(`${endpoint}?${params}`);
            const data = await res.json();

            if (data.success) {
                if (reset) {
                    setPosts(data.data);
                } else {
                    // Deduplicate posts
                    setPosts((prev) => {
                        const existingIds = new Set(prev.map(p => p.id));
                        const newPosts = data.data.filter((p: Post) => !existingIds.has(p.id));
                        return [...prev, ...newPosts];
                    });
                }

                // Update both state and ref
                setCursor(data.meta.cursor);
                cursorRef.current = data.meta.cursor;
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Failed to fetch posts:", error);
        } finally {
            setLoadingPosts(false);
            isLoadingRef.current = false;
        }
    }, []); // No dependencies - uses refs for mutable values

    // Get endpoint based on active tab
    const getEndpoint = useCallback(() => {
        switch (activeTab) {
            case "liked": return `/api/users/${username}/liked`;
            case "saved": return `/api/users/${username}/saved`;
            default: return `/api/users/${username}/posts`;
        }
    }, [activeTab, username]);

    // Debounced load more function (200-500ms delay as per Instagram)
    const loadMore = useCallback(() => {
        if (!hasMore || isLoadingRef.current) return;

        // Clear existing timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Debounce: wait 300ms after scroll stops
        debounceTimerRef.current = setTimeout(() => {
            fetchMorePosts(getEndpoint());
        }, 300);
    }, [hasMore, fetchMorePosts, getEndpoint]);

    // Intersection Observer for infinite scroll
    useEffect(() => {
        const target = loadMoreRef.current;
        if (!target || loading) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && hasMore && !isLoadingRef.current) {
                    loadMore();
                }
            },
            {
                // Trigger when within 500px of the bottom (2-3 rows)
                rootMargin: "500px",
                threshold: 0,
            }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [loading, hasMore, loadMore]);

    // Handle tab change - reset and fetch new data
    const handleTabChange = useCallback((tab: "posts" | "liked" | "saved") => {
        if (tab === activeTab) return;

        setActiveTab(tab);
        setCursor(null);
        setHasMore(true);
        setPosts([]);

        // Fetch posts for the new tab
        const endpoint = tab === "liked"
            ? `/api/users/${username}/liked`
            : tab === "saved"
                ? `/api/users/${username}/saved`
                : `/api/users/${username}/posts`;

        setTimeout(() => fetchMorePosts(endpoint, true), 0);
    }, [activeTab, username, fetchMorePosts]);

    // Handle follow/unfollow
    const handleFollow = async () => {
        if (!profile) return;

        try {
            setFollowLoading(true);
            const res = await fetch(`/api/users/${username}/follow`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setProfile({
                    ...profile,
                    is_following: data.data.is_following,
                    followers_count: data.data.followers_count,
                });
            }
        } catch (error) {
            console.error("Follow failed:", error);
        } finally {
            setFollowLoading(false);
        }
    };

    // Cleanup debounce timer
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <ProfileSkeleton />
                <PostGridSkeleton count={12} />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="mb-4 text-5xl">😕</div>
                <p className="text-gray-500">{error || "User not found"}</p>
                <Link href="/feed" className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">
                    Back to Feed
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Profile Header - Compact Instagram Style */}
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
                {/* Avatar */}
                <div className="relative shrink-0">
                    {profile.profile_picture_url ? (
                        <img
                            src={profile.profile_picture_url}
                            alt={profile.username}
                            className="h-20 w-20 rounded-full object-cover ring-2 ring-white/10 sm:h-32 sm:w-32"
                        />
                    ) : (
                        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-2 ring-white/10 sm:h-32 sm:w-32" />
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                    {/* Username & Actions Row */}
                    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
                        <h1 className="text-xl font-medium text-white">{profile.username}</h1>
                        {profile.is_own_profile ? (
                            <Link
                                href="/settings"
                                className="rounded-lg bg-white/10 px-4 py-1.5 text-sm font-medium text-white hover:bg-white/20"
                            >
                                Edit profile
                            </Link>
                        ) : (
                            <button
                                onClick={handleFollow}
                                disabled={followLoading}
                                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${profile.is_following
                                    ? "bg-white/10 text-white hover:bg-white/20"
                                    : "bg-[#A7F175] text-black hover:bg-[#95d966]"
                                    }`}
                            >
                                {followLoading ? "..." : profile.is_following ? "Following" : "Follow"}
                            </button>
                        )}
                    </div>

                    {/* Stats Row */}
                    <div className="mt-4 flex justify-center gap-8 sm:justify-start">
                        <div className="text-center sm:text-left">
                            <span className="font-semibold text-white">{profile.posts_count}</span>
                            <span className="ml-1 text-gray-400">posts</span>
                        </div>
                        <div className="text-center sm:text-left">
                            <span className="font-semibold text-white">{profile.followers_count.toLocaleString()}</span>
                            <span className="ml-1 text-gray-400">followers</span>
                        </div>
                        <div className="text-center sm:text-left">
                            <span className="font-semibold text-white">{profile.following_count}</span>
                            <span className="ml-1 text-gray-400">following</span>
                        </div>
                    </div>

                    {/* Bio */}
                    {profile.bio && (
                        <p className="mt-3 text-sm text-gray-300">{profile.bio}</p>
                    )}

                    {/* Links */}
                    {(profile.website_url || profile.twitter_handle) && (
                        <div className="mt-2 flex flex-wrap gap-3 justify-center sm:justify-start">
                            {profile.website_url && (
                                <a
                                    href={profile.website_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-[#A7F175] hover:underline"
                                >
                                    {new URL(profile.website_url).hostname}
                                </a>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Tabs - Instagram Style */}
            <div className="flex border-t border-white/10">
                {(["posts", "saved"] as const).map((tab) => {
                    // Only show saved for own profile
                    if (tab === "saved" && !profile.is_own_profile) return null;

                    return (
                        <button
                            key={tab}
                            onClick={() => handleTabChange(tab)}
                            className={`flex flex-1 items-center justify-center gap-2 border-t py-3 text-xs font-medium uppercase tracking-wider transition-all ${activeTab === tab
                                ? "border-white text-white -mt-px"
                                : "border-transparent text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {tab === "posts" ? <GridIcon /> : <BookmarkIcon />}
                            <span className="hidden sm:inline">{tab}</span>
                        </button>
                    );
                })}
            </div>

            {/* Posts Grid - Instagram 3-column layout */}
            {loadingPosts && posts.length === 0 ? (
                <PostGridSkeleton count={12} />
            ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-4 rounded-full border border-white/10 p-6">
                        {activeTab === "posts" ? <GridIcon /> : <BookmarkIcon />}
                    </div>
                    <p className="text-xl font-light text-white">
                        {activeTab === "posts" ? "No Posts Yet" : "No Saved Posts"}
                    </p>
                    {profile.is_own_profile && activeTab === "posts" && (
                        <Link
                            href="/create"
                            className="mt-4 rounded-lg bg-[#A7F175] px-5 py-2 text-sm font-medium text-black hover:bg-[#95d966]"
                        >
                            Share your first post
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    {/* 3-Column Grid with 3px gap (Instagram style) */}
                    <div className="grid grid-cols-3 gap-1">
                        {posts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group relative aspect-square cursor-pointer overflow-hidden bg-white/5"
                            >
                                <img
                                    src={post.thumbnail_url || post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
                                    loading="lazy"
                                />
                                {/* Hover overlay with stats */}
                                <div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                    <div className="flex items-center gap-1.5 text-white">
                                        <HeartIcon />
                                        <span className="font-semibold">{post.likes_count}</span>
                                    </div>
                                    {post.comments_count !== undefined && (
                                        <div className="flex items-center gap-1.5 text-white">
                                            <CommentIcon />
                                            <span className="font-semibold">{post.comments_count}</span>
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Intersection Observer Target - Hidden element */}
                    <div ref={loadMoreRef} className="h-1" />

                    {/* Loading indicator for infinite scroll */}
                    {loadingPosts && posts.length > 0 && (
                        <div className="flex justify-center py-4">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                        </div>
                    )}

                    {/* End of posts indicator */}
                    {!hasMore && posts.length > 0 && (
                        <div className="py-6 text-center text-sm text-gray-600">
                            You&apos;ve seen all posts
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
