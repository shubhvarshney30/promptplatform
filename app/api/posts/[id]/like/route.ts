import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/posts/[id]/like - Toggle like
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to like posts" } },
                { status: 401 }
            );
        }

        // Check if post exists
        const { data: post } = await supabase
            .from("posts")
            .select("id, user_id, likes_count")
            .eq("id", postId)
            .eq("is_deleted", false)
            .single();

        if (!post) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Post not found" } },
                { status: 404 }
            );
        }

        // Check if already liked
        const { data: existingLike } = await supabase
            .from("post_likes")
            .select("id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .single();

        if (existingLike) {
            // Unlike - remove the like
            await supabase
                .from("post_likes")
                .delete()
                .eq("id", existingLike.id);

            return NextResponse.json({
                success: true,
                data: {
                    is_liked: false,
                    likes_count: Math.max(0, post.likes_count - 1),
                },
                message: "Post unliked",
            });
        } else {
            // Like - add new like
            await supabase
                .from("post_likes")
                .insert({
                    post_id: postId,
                    user_id: user.id,
                });

            // Notification is created automatically via database trigger

            return NextResponse.json({
                success: true,
                data: {
                    is_liked: true,
                    likes_count: post.likes_count + 1,
                },
                message: "Post liked",
            });
        }
    } catch (error) {
        console.error("Like error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// GET /api/posts/[id]/like - Check if liked
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const supabase = await createServerSupabaseClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({
                success: true,
                data: { is_liked: false },
            });
        }

        const { data: like } = await supabase
            .from("post_likes")
            .select("id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .single();

        return NextResponse.json({
            success: true,
            data: { is_liked: !!like },
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
