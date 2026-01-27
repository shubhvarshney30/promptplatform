import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// GET /api/users/[username]/saved - Get user's saved posts
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get("limit") || "20");
        const cursor = searchParams.get("cursor");

        const supabase = await createServerSupabaseClient();

        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();

        // Get target user
        const { data: targetUser, error: userError } = await supabase
            .from("users")
            .select("id")
            .eq("username", username)
            .single();

        if (userError || !targetUser) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // Saved posts are always private - only owner can view
        const isOwnProfile = currentUser?.id === targetUser.id;
        if (!isOwnProfile) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "Saved posts are private" } },
                { status: 403 }
            );
        }

        // Build query for saved posts
        let query = supabase
            .from("post_saves")
            .select(`
                id,
                created_at,
                post:posts (
                    id,
                    title,
                    image_url,
                    thumbnail_url,
                    likes_count,
                    created_at,
                    is_published,
                    is_deleted
                )
            `)
            .eq("user_id", targetUser.id)
            .order("created_at", { ascending: false })
            .limit(limit + 1);

        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: saves, error } = await query;

        if (error) {
            console.error("Error fetching saved posts:", error);
            return NextResponse.json(
                { success: false, error: { code: "QUERY_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Filter out deleted/unpublished posts and format response
        const posts = (saves || [])
            .filter((save: any) => save.post && save.post.is_published && !save.post.is_deleted)
            .map((save: any) => ({
                id: save.post.id,
                title: save.post.title,
                image_url: save.post.image_url,
                thumbnail_url: save.post.thumbnail_url,
                likes_count: save.post.likes_count,
                created_at: save.post.created_at,
                saved_at: save.created_at,
                is_saved: true,
            }));

        const hasMore = posts.length > limit;
        const resultPosts = hasMore ? posts.slice(0, limit) : posts;
        const nextCursor = resultPosts.length > 0
            ? saves![resultPosts.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: resultPosts,
            meta: {
                cursor: nextCursor,
                hasMore,
                count: resultPosts.length,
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
