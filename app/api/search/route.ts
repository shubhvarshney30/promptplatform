import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/search - Search posts
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get("q");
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

        // Use PostgreSQL full-text search
        const searchTerms = query.split(" ").filter(t => t.length > 0).join(" & ");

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
        // For relevance, PostgreSQL handles it automatically

        if (cursor) {
            dbQuery = dbQuery.lt("created_at", cursor);
        }

        const { data: posts, error } = await dbQuery;

        if (error) {
            console.error("Search error:", error);
            // Fallback to ILIKE search if full-text fails
            const { data: fallbackPosts, error: fallbackError } = await supabase
                .from("posts")
                .select(`
          id,
          title,
          description,
          image_url,
          thumbnail_url,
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
                .or(`title.ilike.%${query}%,description.ilike.%${query}%,prompt_text.ilike.%${query}%`)
                .order("created_at", { ascending: false })
                .limit(limit);

            if (fallbackError) {
                return NextResponse.json(
                    { success: false, error: { code: "SEARCH_ERROR", message: fallbackError.message } },
                    { status: 500 }
                );
            }

            const transformedPosts = fallbackPosts?.map(post => ({
                ...post,
                user: post.users,
                users: undefined,
            })) || [];

            return NextResponse.json({
                success: true,
                data: transformedPosts,
                meta: {
                    query,
                    cursor: null,
                    hasMore: false,
                },
            });
        }

        // Get user's likes if authenticated
        let userLikes: string[] = [];
        if (user && posts && posts.length > 0) {
            const postIds = posts.map(p => p.id);
            const { data: likes } = await supabase
                .from("post_likes")
                .select("post_id")
                .eq("user_id", user.id)
                .in("post_id", postIds);

            userLikes = likes?.map(l => l.post_id) || [];
        }

        const transformedPosts = posts?.map(post => ({
            ...post,
            user: post.users,
            users: undefined,
            is_liked: userLikes.includes(post.id),
        })) || [];

        const nextCursor = posts && posts.length === limit
            ? posts[posts.length - 1].created_at
            : null;

        // Analytics logging removed - table would need to be created first

        return NextResponse.json({
            success: true,
            data: transformedPosts,
            meta: {
                query,
                cursor: nextCursor,
                hasMore: !!nextCursor,
                resultCount: transformedPosts.length,
            },
        });
    } catch (error) {
        console.error("Search API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
