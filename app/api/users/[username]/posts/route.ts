import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// GET /api/users/[username]/posts - Get user's posts
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");

        const supabase = await createServerSupabaseClient();

        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();

        // Get target user
        const { data: targetUser } = await supabase
            .from("users")
            .select("id")
            .eq("username", username)
            .eq("is_active", true)
            .single();

        if (!targetUser) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // Build query
        let query = supabase
            .from("posts")
            .select(`
        id,
        title,
        image_url,
        thumbnail_url,
        ai_tool,
        likes_count,
        comments_count,
        saves_count,
        created_at
      `)
            .eq("user_id", targetUser.id)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(limit);

        // Only show published posts unless viewing own profile
        if (!currentUser || currentUser.id !== targetUser.id) {
            query = query.eq("is_published", true);
        }

        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: posts, error } = await query;

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get user's likes if authenticated
        let userLikes: string[] = [];
        if (currentUser && posts && posts.length > 0) {
            const postIds = posts.map(p => p.id);
            const { data: likes } = await supabase
                .from("post_likes")
                .select("post_id")
                .eq("user_id", currentUser.id)
                .in("post_id", postIds);

            userLikes = likes?.map(l => l.post_id) || [];
        }

        const transformedPosts = posts?.map(post => ({
            ...post,
            is_liked: userLikes.includes(post.id),
        })) || [];

        const nextCursor = posts && posts.length === limit
            ? posts[posts.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: transformedPosts,
            meta: {
                cursor: nextCursor,
                hasMore: !!nextCursor,
            },
        });
    } catch (error) {
        console.error("Get user posts error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
