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

        // Check if post exists and get current data
        const { data: post, error: postError } = await supabase
            .from("posts")
            .select("id, user_id, likes_count")
            .eq("id", postId)
            .eq("is_deleted", false)
            .single();

        if (postError || !post) {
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
            const { error: deleteError } = await supabase
                .from("post_likes")
                .delete()
                .eq("id", existingLike.id);

            if (deleteError) {
                console.error("Unlike error:", deleteError);
                return NextResponse.json(
                    { success: false, error: { code: "UNLIKE_ERROR", message: "Failed to unlike post" } },
                    { status: 500 }
                );
            }

            // Fetch the updated likes_count after trigger execution
            const { data: updatedPost } = await supabase
                .from("posts")
                .select("likes_count")
                .eq("id", postId)
                .single();

            return NextResponse.json({
                success: true,
                data: {
                    is_liked: false,
                    likes_count: updatedPost?.likes_count ?? Math.max(0, post.likes_count - 1),
                },
                message: "Post unliked",
            });
        } else {
            // Like - add new like
            const { error: insertError } = await supabase
                .from("post_likes")
                .insert({
                    post_id: postId,
                    user_id: user.id,
                });

            if (insertError) {
                // Handle unique constraint violation (already liked)
                if (insertError.code === '23505') {
                    return NextResponse.json({
                        success: true,
                        data: {
                            is_liked: true,
                            likes_count: post.likes_count,
                        },
                        message: "Post already liked",
                    });
                }
                console.error("Like error:", insertError);
                return NextResponse.json(
                    { success: false, error: { code: "LIKE_ERROR", message: "Failed to like post" } },
                    { status: 500 }
                );
            }

            // Fetch the updated likes_count after trigger execution
            const { data: updatedPost } = await supabase
                .from("posts")
                .select("likes_count")
                .eq("id", postId)
                .single();

            // Notification is created automatically via database trigger

            return NextResponse.json({
                success: true,
                data: {
                    is_liked: true,
                    likes_count: updatedPost?.likes_count ?? post.likes_count + 1,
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
        console.error("Like check error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
