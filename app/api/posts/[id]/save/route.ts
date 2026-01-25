import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/posts/[id]/save - Toggle save
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to save posts" } },
                { status: 401 }
            );
        }

        // Check if post exists
        const { data: post } = await supabase
            .from("posts")
            .select("id, saves_count")
            .eq("id", postId)
            .eq("is_deleted", false)
            .single();

        if (!post) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Post not found" } },
                { status: 404 }
            );
        }

        // Check if already saved
        const { data: existingSave } = await supabase
            .from("post_saves")
            .select("id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .single();

        if (existingSave) {
            // Unsave
            await supabase
                .from("post_saves")
                .delete()
                .eq("id", existingSave.id);

            return NextResponse.json({
                success: true,
                data: {
                    is_saved: false,
                    saves_count: Math.max(0, post.saves_count - 1),
                },
                message: "Post unsaved",
            });
        } else {
            // Save
            await supabase
                .from("post_saves")
                .insert({
                    post_id: postId,
                    user_id: user.id,
                });

            return NextResponse.json({
                success: true,
                data: {
                    is_saved: true,
                    saves_count: post.saves_count + 1,
                },
                message: "Post saved",
            });
        }
    } catch (error) {
        console.error("Save error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// GET /api/posts/[id]/save - Check if saved
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const supabase = await createServerSupabaseClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({
                success: true,
                data: { is_saved: false },
            });
        }

        const { data: save } = await supabase
            .from("post_saves")
            .select("id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .single();

        return NextResponse.json({
            success: true,
            data: { is_saved: !!save },
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
