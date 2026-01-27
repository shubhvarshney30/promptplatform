import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// GET /api/users/[username]/liked - Get user's liked posts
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

        // Check if viewing own profile (liked posts are private by default)
        const isOwnProfile = currentUser?.id === targetUser.id;
        if (!isOwnProfile) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "Liked posts are private" } },
                { status: 403 }
            );
        }

        // Build query for liked posts
        let query = supabase
            .from("post_likes")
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

        const { data: likes, error } = await query;

        if (error) {
            console.error("Error fetching liked posts:", error);
            return NextResponse.json(
                { success: false, error: { code: "QUERY_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Filter out deleted/unpublished posts and format response
        const posts = (likes || [])
            .filter((like: any) => like.post && like.post.is_published && !like.post.is_deleted)
            .map((like: any) => ({
                id: like.post.id,
                title: like.post.title,
                image_url: like.post.image_url,
                thumbnail_url: like.post.thumbnail_url,
                likes_count: like.post.likes_count,
                created_at: like.post.created_at,
                liked_at: like.created_at,
                is_liked: true,
            }));

        const hasMore = posts.length > limit;
        const resultPosts = hasMore ? posts.slice(0, limit) : posts;
        const nextCursor = resultPosts.length > 0
            ? likes![resultPosts.length - 1].created_at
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
        console.error("Get liked posts error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
