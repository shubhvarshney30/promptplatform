"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { ProfileSkeleton, PostGridSkeleton } from "@/components/ui/Loader";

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
    is_liked?: boolean;
}

export default function ProfilePage() {
    const params = useParams();
    const router = useRouter();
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

    // Fetch profile
    useEffect(() => {
        async function fetchProfile() {
            try {
                setLoading(true);
                setError(null);
                const res = await fetch(`/api/users/${username}`);
                const data = await res.json();

                console.log("Profile API response:", data); // Debug log

                if (data.success) {
                    setProfile(data.data);
                    setPosts(data.data.recent_posts || []);
                } else {
                    // Show error instead of redirecting
                    setError(data.error?.message || "User not found");
                    console.error("Profile fetch failed:", data.error);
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

    // Fetch more posts
    const fetchPosts = useCallback(async (reset = false) => {
        try {
            setLoadingPosts(true);

            const params = new URLSearchParams({ limit: "20" });
            if (cursor && !reset) {
                params.set("cursor", cursor);
            }

            const res = await fetch(`/api/users/${username}/posts?${params}`);
            const data = await res.json();

            if (data.success) {
                if (reset) {
                    setPosts(data.data);
                } else {
                    setPosts((prev) => [...prev, ...data.data]);
                }
                setCursor(data.meta.cursor);
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Failed to fetch posts:", error);
        } finally {
            setLoadingPosts(false);
        }
    }, [username, cursor]);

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

    if (loading) {
        return (
            <div className="space-y-8">
                <ProfileSkeleton />
                <PostGridSkeleton count={6} />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="text-center py-16">
                <div className="text-5xl mb-4">😕</div>
                <p className="text-gray-500">{error || "User not found"}</p>
                <Link href="/feed" className="btn-secondary mt-4 inline-block">
                    Back to Feed
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Profile Header */}
            <div className="glass-card p-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    {/* Avatar */}
                    {profile.profile_picture_url ? (
                        <img
                            src={profile.profile_picture_url}
                            alt={profile.username}
                            className="h-24 w-24 shrink-0 rounded-full object-cover"
                        />
                    ) : (
                        <div className="h-24 w-24 shrink-0 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                    )}

                    {/* Info */}
                    <div className="flex-1 text-center sm:text-left">
                        <h1 className="text-2xl font-bold text-white">@{profile.username}</h1>
                        {profile.bio && <p className="mt-2 text-gray-400">{profile.bio}</p>}

                        {/* Links */}
                        {(profile.website_url || profile.twitter_handle) && (
                            <div className="mt-2 flex flex-wrap gap-4 justify-center sm:justify-start">
                                {profile.website_url && (
                                    <a
                                        href={profile.website_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-[#A7F175] hover:underline"
                                    >
                                        🌐 Website
                                    </a>
                                )}
                                {profile.twitter_handle && (
                                    <a
                                        href={`https://twitter.com/${profile.twitter_handle}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-[#A7F175] hover:underline"
                                    >
                                        𝕏 @{profile.twitter_handle}
                                    </a>
                                )}
                            </div>
                        )}

                        {/* Stats */}
                        <div className="mt-4 flex justify-center gap-6 sm:justify-start">
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">{profile.posts_count}</p>
                                <p className="text-sm text-gray-500">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">
                                    {profile.followers_count.toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-500">Followers</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-white">{profile.following_count}</p>
                                <p className="text-sm text-gray-500">Following</p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    {profile.is_own_profile ? (
                        <Link href="/settings" className="btn-secondary px-6">
                            Edit Profile
                        </Link>
                    ) : (
                        <button
                            onClick={handleFollow}
                            disabled={followLoading}
                            className={`${profile.is_following ? "btn-secondary" : "btn-primary"} px-6`}
                        >
                            {followLoading ? "..." : profile.is_following ? "Following" : "Follow"}
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 rounded-full bg-white/5 p-1">
                {(["posts", "liked", "saved"] as const).map((tab) => {
                    // Only show liked/saved for own profile
                    if ((tab === "liked" || tab === "saved") && !profile.is_own_profile) {
                        return null;
                    }
                    return (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 rounded-full py-2 text-sm font-medium capitalize transition-colors ${activeTab === tab
                                ? "bg-white/10 text-white"
                                : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {tab}
                        </button>
                    );
                })}
            </div>

            {/* Posts Grid */}
            {posts.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-gray-500">No posts yet</p>
                    {profile.is_own_profile && (
                        <Link href="/create" className="btn-primary mt-4 inline-block">
                            Create Your First Post
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {posts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/post/${post.id}`}
                                className="group relative aspect-[3/4] overflow-hidden rounded-xl"
                            >
                                <img
                                    src={post.thumbnail_url || post.image_url}
                                    alt={post.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                    <span className="text-white">❤️ {post.likes_count}</span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Load More */}
                    {hasMore && (
                        <div className="flex justify-center pt-4">
                            <button
                                onClick={() => fetchPosts()}
                                disabled={loadingPosts}
                                className="btn-secondary"
                            >
                                {loadingPosts ? "Loading..." : "Load more"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
