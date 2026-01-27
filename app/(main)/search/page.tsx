"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { PostGridSkeleton } from "@/components/ui/Loader";
import { SearchIcon, HeartIcon } from "@/components/ui/Icons";

interface Post {
    id: string;
    title: string;
    image_url: string;
    thumbnail_url?: string;
    likes_count: number;
    ai_tool: string;
    user: {
        username: string;
        profile_picture_url: string | null;
    };
}

interface User {
    id: string;
    username: string;
    display_name?: string;
    profile_picture_url: string | null;
    bio?: string;
    posts_count: number;
    followers_count: number;
    is_following: boolean;
    is_own_profile: boolean;
}

// Local storage key for recent searches
const RECENT_SEARCHES_KEY = "promptgo_recent_searches";
const MAX_RECENT_SEARCHES = 10;

function SearchContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const query = searchParams.get("q") || "";

    const [searchInput, setSearchInput] = useState(query);
    const [activeTab, setActiveTab] = useState<"posts" | "users">("posts");
    const [posts, setPosts] = useState<Post[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [cursor, setCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const debounceTimer = useRef<NodeJS.Timeout | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Load recent searches from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
        if (saved) {
            try {
                setRecentSearches(JSON.parse(saved));
            } catch {
                setRecentSearches([]);
            }
        }
    }, []);

    // Save search to recent searches
    const saveRecentSearch = useCallback((term: string) => {
        if (!term || term.length < 2) return;

        setRecentSearches(prev => {
            const filtered = prev.filter(s => s.toLowerCase() !== term.toLowerCase());
            const updated = [term, ...filtered].slice(0, MAX_RECENT_SEARCHES);
            localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
            return updated;
        });
    }, []);

    // Clear recent searches
    const clearRecentSearches = () => {
        setRecentSearches([]);
        localStorage.removeItem(RECENT_SEARCHES_KEY);
    };

    // Remove single recent search
    const removeRecentSearch = (term: string) => {
        setRecentSearches(prev => {
            const updated = prev.filter(s => s !== term);
            localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
            return updated;
        });
    };

    // Fetch results
    const fetchResults = useCallback(async (reset = false, tabType?: "posts" | "users") => {
        if (!query || query.length < 2) return;

        const type = tabType || activeTab;

        try {
            if (reset) {
                setLoading(true);
                if (type === "posts") setPosts([]);
                else setUsers([]);
            } else {
                setLoadingMore(true);
            }

            const params = new URLSearchParams({
                q: query,
                type,
                limit: "20",
            });

            if (cursor && !reset) {
                params.set("cursor", cursor);
            }

            const res = await fetch(`/api/search?${params}`);
            const data = await res.json();

            if (data.success) {
                if (type === "posts") {
                    if (reset) {
                        setPosts(data.data);
                    } else {
                        setPosts((prev) => {
                            const existingIds = new Set(prev.map(p => p.id));
                            const newPosts = data.data.filter((p: Post) => !existingIds.has(p.id));
                            return [...prev, ...newPosts];
                        });
                    }
                } else {
                    if (reset) {
                        setUsers(data.data);
                    } else {
                        setUsers((prev) => {
                            const existingIds = new Set(prev.map(u => u.id));
                            const newUsers = data.data.filter((u: User) => !existingIds.has(u.id));
                            return [...prev, ...newUsers];
                        });
                    }
                }
                setCursor(data.meta.cursor);
                setHasMore(data.meta.hasMore);
            }
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [query, cursor, activeTab]);

    // Execute search
    const executeSearch = useCallback((term: string) => {
        if (!term || term.length < 2) return;
        saveRecentSearch(term);
        setShowSuggestions(false);
        router.push(`/search?q=${encodeURIComponent(term)}`);
    }, [router, saveRecentSearch]);

    // Handle form submit
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        executeSearch(searchInput);
    };

    // Handle input change with debounce for live suggestions
    const handleInputChange = (value: string) => {
        setSearchInput(value);

        // Clear previous timer
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }

        // Show suggestions dropdown
        setShowSuggestions(value.length > 0);
    };

    // Effect: fetch results when query or tab changes
    useEffect(() => {
        setCursor(null);
        setHasMore(true);
        fetchResults(true);
        // Update input to match URL
        setSearchInput(query);
    }, [query]);

    // Effect: refetch when tab changes
    useEffect(() => {
        if (query) {
            setCursor(null);
            setHasMore(true);
            fetchResults(true, activeTab);
        }
    }, [activeTab]);

    // Handle follow toggle
    const handleFollow = async (username: string) => {
        try {
            const res = await fetch(`/api/users/${username}/follow`, { method: "POST" });
            const data = await res.json();

            if (data.success) {
                setUsers(prev => prev.map(u =>
                    u.username === username
                        ? { ...u, is_following: data.data.is_following, followers_count: data.data.followers_count }
                        : u
                ));
            }
        } catch (error) {
            console.error("Follow failed:", error);
        }
    };

    // Filter recent searches based on input
    const filteredRecent = recentSearches.filter(
        s => s.toLowerCase().includes(searchInput.toLowerCase()) && s.toLowerCase() !== searchInput.toLowerCase()
    );

    return (
        <div className="space-y-4">
            {/* Search Header */}
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Search</h1>
                </div>

                {/* Search Input */}
                <form onSubmit={handleSubmit} className="relative">
                    <div className="relative">
                        <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={searchInput}
                            onChange={(e) => handleInputChange(e.target.value)}
                            onFocus={() => setShowSuggestions(true)}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            placeholder="Search prompts, users, tags..."
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:border-[#A7F175]/50 focus:outline-none"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchInput("");
                                    inputRef.current?.focus();
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    {/* Suggestions Dropdown */}
                    {showSuggestions && (filteredRecent.length > 0 || (recentSearches.length > 0 && !searchInput)) && (
                        <div className="absolute z-20 mt-2 w-full rounded-xl border border-white/10 bg-[#0a0a0a] p-2 shadow-xl">
                            <div className="flex items-center justify-between px-2 py-1">
                                <span className="text-xs text-gray-500">Recent Searches</span>
                                <button
                                    onClick={clearRecentSearches}
                                    className="text-xs text-gray-500 hover:text-red-400"
                                >
                                    Clear all
                                </button>
                            </div>
                            {(searchInput ? filteredRecent : recentSearches).slice(0, 5).map((term) => (
                                <div
                                    key={term}
                                    className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-white/5"
                                >
                                    <button
                                        onClick={() => executeSearch(term)}
                                        className="flex flex-1 items-center gap-2 text-left text-sm text-gray-300"
                                    >
                                        <span className="text-gray-500">🕐</span>
                                        {term}
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeRecentSearch(term);
                                        }}
                                        className="p-1 text-gray-600 hover:text-red-400"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </form>

                {/* Tabs */}
                {query && (
                    <div className="flex gap-1 rounded-full bg-white/5 p-1">
                        <button
                            onClick={() => setActiveTab("posts")}
                            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${activeTab === "posts"
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            Posts
                        </button>
                        <button
                            onClick={() => setActiveTab("users")}
                            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${activeTab === "users"
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            Users
                        </button>
                    </div>
                )}
            </div>

            {/* Results Label */}
            {query && (
                <p className="text-xs text-gray-500">
                    {loading ? "Searching..." : `Results for "${query}"`}
                </p>
            )}

            {/* Results */}
            {!query ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 rounded-full bg-white/5 p-4">
                        <SearchIcon className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-500">Search for prompts, users, or tags</p>
                    <p className="mt-1 text-xs text-gray-600">Enter at least 2 characters</p>

                    {/* Popular Tags - suggestions when no search */}
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {["landscape", "portrait", "anime", "cyberpunk", "fantasy", "abstract"].map((tag) => (
                            <button
                                key={tag}
                                onClick={() => executeSearch(tag)}
                                className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400 transition-colors hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                            >
                                #{tag}
                            </button>
                        ))}
                    </div>
                </div>
            ) : loading ? (
                activeTab === "posts" ? (
                    <PostGridSkeleton count={8} />
                ) : (
                    <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="flex items-center gap-4 rounded-xl bg-white/5 p-4 animate-pulse">
                                <div className="h-12 w-12 rounded-full bg-white/10" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-32 rounded bg-white/10" />
                                    <div className="h-3 w-24 rounded bg-white/10" />
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : activeTab === "posts" ? (
                posts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="mb-3 rounded-full bg-white/5 p-4">
                            <SearchIcon className="h-6 w-6 text-gray-500" />
                        </div>
                        <p className="text-sm text-gray-500">No posts found for "{query}"</p>
                        <p className="mt-1 text-xs text-gray-600">Try different keywords or check the Users tab</p>
                    </div>
                ) : (
                    <>
                        {/* Posts Grid */}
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
                                        <div className="flex items-center gap-1 text-white">
                                            <HeartIcon filled className="h-4 w-4" />
                                            <span className="text-sm font-medium">{post.likes_count}</span>
                                        </div>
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

                        {/* Load More */}
                        {hasMore && (
                            <div className="flex justify-center pt-2">
                                <button
                                    onClick={() => fetchResults()}
                                    disabled={loadingMore}
                                    className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-gray-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                                >
                                    {loadingMore ? (
                                        <span className="flex items-center gap-2">
                                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                                            Loading...
                                        </span>
                                    ) : (
                                        "Load more"
                                    )}
                                </button>
                            </div>
                        )}
                    </>
                )
            ) : (
                // Users Tab
                users.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="mb-3 rounded-full bg-white/5 p-4">
                            <span className="text-2xl">👤</span>
                        </div>
                        <p className="text-sm text-gray-500">No users found for "{query}"</p>
                        <p className="mt-1 text-xs text-gray-600">Try searching by username</p>
                    </div>
                ) : (
                    <>
                        {/* Users List */}
                        <div className="space-y-3">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-colors hover:bg-white/5"
                                >
                                    <Link href={`/profile/${user.username}`}>
                                        {user.profile_picture_url ? (
                                            <img
                                                src={user.profile_picture_url}
                                                alt={user.username}
                                                className="h-12 w-12 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                                        )}
                                    </Link>

                                    <div className="flex-1 min-w-0">
                                        <Link
                                            href={`/profile/${user.username}`}
                                            className="font-medium text-white hover:text-[#A7F175] truncate block"
                                        >
                                            @{user.username}
                                        </Link>
                                        {user.display_name && (
                                            <p className="text-sm text-gray-500 truncate">{user.display_name}</p>
                                        )}
                                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                            <span>{user.posts_count} posts</span>
                                            <span>•</span>
                                            <span>{user.followers_count.toLocaleString()} followers</span>
                                        </div>
                                    </div>

                                    {!user.is_own_profile && (
                                        <button
                                            onClick={() => handleFollow(user.username)}
                                            className={`shrink-0 ${user.is_following ? "btn-secondary" : "btn-primary"
                                                } px-4 py-2 text-sm`}
                                        >
                                            {user.is_following ? "Following" : "Follow"}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Load More Users */}
                        {hasMore && (
                            <div className="flex justify-center pt-2">
                                <button
                                    onClick={() => fetchResults()}
                                    disabled={loadingMore}
                                    className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-gray-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                                >
                                    {loadingMore ? "Loading..." : "Load more"}
                                </button>
                            </div>
                        )}
                    </>
                )
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                    <div className="h-6 w-24 animate-pulse rounded bg-white/10" />
                </div>
                <div className="h-12 w-full animate-pulse rounded-xl bg-white/10" />
                <PostGridSkeleton count={8} />
            </div>
        }>
            <SearchContent />
        </Suspense>
    );
}
