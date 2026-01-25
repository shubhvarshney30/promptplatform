import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/posts/saved - Get user's saved posts
export async function GET(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");

        // Get saved post IDs
        let query = supabase
            .from("post_saves")
            .select(`
        id,
        created_at,
        post_id
      `)
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: saves, error: savesError } = await query;

        if (savesError) {
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: savesError.message } },
                { status: 500 }
            );
        }

        if (!saves || saves.length === 0) {
            return NextResponse.json({
                success: true,
                data: [],
                meta: { cursor: null, hasMore: false },
            });
        }

        // Get full post details
        const postIds = saves.map(s => s.post_id);
        const { data: posts, error: postsError } = await supabase
            .from("posts")
            .select(`
        id,
        title,
        image_url,
        thumbnail_url,
        ai_tool,
        users (
          username,
          profile_picture_url
        )
      `)
            .in("id", postIds)
            .eq("is_deleted", false);

        if (postsError) {
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: postsError.message } },
                { status: 500 }
            );
        }

        // Map posts with save order
        const postsMap = new Map(posts?.map(p => [p.id, p]) || []);
        const orderedPosts = saves
            .map(s => {
                const post = postsMap.get(s.post_id);
                if (!post) return null;
                const user = post.users as unknown as { username: string; profile_picture_url: string | null } | null;
                return {
                    id: post.id,
                    title: post.title,
                    image_url: post.image_url,
                    thumbnail_url: post.thumbnail_url,
                    ai_tool: post.ai_tool,
                    username: user?.username,
                    saved_at: s.created_at,
                };
            })
            .filter(Boolean);

        const nextCursor = saves.length === limit
            ? saves[saves.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: orderedPosts,
            meta: {
                cursor: nextCursor,
                hasMore: !!nextCursor,
            },
        });
    } catch (error) {
        console.error("Get saved posts error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
