import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/search - Search posts and users
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get("q");
        const type = searchParams.get("type") || "posts"; // posts, users, all
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");
        const category = searchParams.get("category");
        const aiTool = searchParams.get("aiTool");
        const sort = searchParams.get("sort") || "relevance"; // relevance, recent, popular

        if (!query || query.length < 2) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Search query must be at least 2 characters" } },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();

        // Handle different search types
        if (type === "users") {
            const result = await searchUsers(supabase, query, limit, cursor, user?.id);
            return NextResponse.json({
                success: true,
                data: result.users,
                meta: {
                    query,
                    cursor: result.cursor,
                    hasMore: result.hasMore,
                    resultCount: result.users.length,
                },
            });
        } else if (type === "all") {
            // Search both posts and users
            const [postsResult, usersResult] = await Promise.all([
                searchPosts(supabase, query, limit, cursor, category, aiTool, sort, user?.id),
                searchUsers(supabase, query, 5, null, user?.id), // Limit users to 5 in combined search
            ]);

            return NextResponse.json({
                success: true,
                data: {
                    posts: postsResult.posts,
                    users: usersResult.users,
                },
                meta: {
                    query,
                    cursor: postsResult.cursor,
                    hasMore: postsResult.hasMore,
                },
            });
        } else {
            // Default: search posts only
            const result = await searchPosts(supabase, query, limit, cursor, category, aiTool, sort, user?.id);
            return NextResponse.json({
                success: true,
                data: result.posts,
                meta: {
                    query,
                    cursor: result.cursor,
                    hasMore: result.hasMore,
                    resultCount: result.posts.length,
                },
            });
        }
    } catch (error) {
        console.error("Search API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// Search posts with full-text search
async function searchPosts(
    supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
    query: string,
    limit: number,
    cursor: string | null,
    category: string | null,
    aiTool: string | null,
    sort: string,
    userId: string | undefined
) {
    // Prepare search terms for PostgreSQL full-text search
    const searchTerms = query
        .split(" ")
        .filter(t => t.length > 0)
        .map(t => t.replace(/[^\w]/g, "")) // Remove special chars
        .filter(t => t.length > 0)
        .join(" & ");

    let posts: any[] = [];
    let searchError = null;

    // Try full-text search first
    if (searchTerms) {
        let dbQuery = supabase
            .from("posts")
            .select(`
                id,
                title,
                description,
                image_url,
                thumbnail_url,
                prompt_text,
                ai_tool,
                category,
                tags,
                likes_count,
                comments_count,
                saves_count,
                created_at,
                user_id,
                users (
                    id,
                    username,
                    profile_picture_url
                )
            `)
            .eq("is_published", true)
            .eq("is_deleted", false)
            .textSearch("search_vector", searchTerms, {
                type: "websearch",
                config: "english",
            })
            .limit(limit);

        // Apply filters
        if (category) {
            dbQuery = dbQuery.eq("category", category);
        }
        if (aiTool) {
            dbQuery = dbQuery.eq("ai_tool", aiTool);
        }

        // Apply sorting
        if (sort === "recent") {
            dbQuery = dbQuery.order("created_at", { ascending: false });
        } else if (sort === "popular") {
            dbQuery = dbQuery.order("likes_count", { ascending: false });
        }

        if (cursor) {
            dbQuery = dbQuery.lt("created_at", cursor);
        }

        const { data, error } = await dbQuery;
        posts = data || [];
        searchError = error;
    }

    // Fallback to ILIKE search if full-text fails or returns nothing
    if (searchError || posts.length === 0) {
        let fallbackQuery = supabase
            .from("posts")
            .select(`
                id,
                title,
                description,
                image_url,
                thumbnail_url,
                prompt_text,
                ai_tool,
                category,
                tags,
                likes_count,
                comments_count,
                saves_count,
                created_at,
                user_id,
                users (
                    id,
                    username,
                    profile_picture_url
                )
            `)
            .eq("is_published", true)
            .eq("is_deleted", false)
            .or(`title.ilike.%${query}%,description.ilike.%${query}%,prompt_text.ilike.%${query}%,tags.cs.{${query}}`)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (category) {
            fallbackQuery = fallbackQuery.eq("category", category);
        }
        if (aiTool) {
            fallbackQuery = fallbackQuery.eq("ai_tool", aiTool);
        }
        if (cursor) {
            fallbackQuery = fallbackQuery.lt("created_at", cursor);
        }

        const { data: fallbackPosts } = await fallbackQuery;
        posts = fallbackPosts || [];
    }

    // Get user's likes if authenticated
    let userLikes: string[] = [];
    if (userId && posts.length > 0) {
        const postIds = posts.map(p => p.id);
        const { data: likes } = await supabase
            .from("post_likes")
            .select("post_id")
            .eq("user_id", userId)
            .in("post_id", postIds);

        userLikes = likes?.map(l => l.post_id) || [];
    }

    const transformedPosts = posts.map(post => ({
        ...post,
        user: post.users,
        users: undefined,
        is_liked: userLikes.includes(post.id),
    }));

    const nextCursor = posts.length === limit ? posts[posts.length - 1].created_at : null;

    return {
        posts: transformedPosts,
        cursor: nextCursor,
        hasMore: !!nextCursor,
    };
}

// Search users by username or display_name
async function searchUsers(
    supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
    query: string,
    limit: number,
    cursor: string | null,
    currentUserId: string | undefined
) {
    // Search users by username or display_name
    let dbQuery = supabase
        .from("users")
        .select(`
            id,
            username,
            display_name,
            profile_picture_url,
            bio,
            posts_count,
            followers_count,
            following_count,
            created_at
        `)
        .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
        .order("followers_count", { ascending: false })
        .limit(limit);

    if (cursor) {
        dbQuery = dbQuery.lt("created_at", cursor);
    }

    const { data: users, error } = await dbQuery;

    if (error) {
        console.error("User search error:", error);
        return { users: [], cursor: null, hasMore: false };
    }

    // Check follow status for each user if logged in
    let followStatus: Record<string, boolean> = {};
    if (currentUserId && users && users.length > 0) {
        const userIds = users.map(u => u.id);
        const { data: follows } = await supabase
            .from("user_follows")
            .select("following_id")
            .eq("follower_id", currentUserId)
            .in("following_id", userIds);

        followStatus = (follows || []).reduce((acc, f) => {
            acc[f.following_id] = true;
            return acc;
        }, {} as Record<string, boolean>);
    }

    const transformedUsers = (users || []).map(user => ({
        ...user,
        is_following: followStatus[user.id] || false,
        is_own_profile: user.id === currentUserId,
    }));

    const nextCursor = users && users.length === limit ? users[users.length - 1].created_at : null;

    return {
        users: transformedUsers,
        cursor: nextCursor,
        hasMore: !!nextCursor,
    };
}
