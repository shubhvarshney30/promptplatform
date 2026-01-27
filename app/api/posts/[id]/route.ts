import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/posts/[id] - Get single post
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createServerSupabaseClient();

        // Get current user
        const { data: { user } } = await supabase.auth.getUser();

        // Fetch post with user data
        const { data: post, error } = await supabase
            .from("posts")
            .select(`
        *,
        users (
          id,
          username,
          profile_picture_url,
          bio
        )
      `)
            .eq("id", id)
            .eq("is_deleted", false)
            .single();

        if (error || !post) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Post not found" } },
                { status: 404 }
            );
        }

        // Check if viewing own post or published
        if (!post.is_published && post.user_id !== user?.id) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Post not found" } },
                { status: 404 }
            );
        }

        // Get user interaction status
        let is_liked = false;
        let is_saved = false;
        let is_following = false;

        if (user) {
            const [likeResult, saveResult, followResult] = await Promise.all([
                supabase
                    .from("post_likes")
                    .select("id")
                    .eq("post_id", id)
                    .eq("user_id", user.id)
                    .single(),
                supabase
                    .from("post_saves")
                    .select("id")
                    .eq("post_id", id)
                    .eq("user_id", user.id)
                    .single(),
                supabase
                    .from("user_follows")
                    .select("id")
                    .eq("follower_id", user.id)
                    .eq("following_id", post.user_id)
                    .single(),
            ]);

            is_liked = !!likeResult.data;
            is_saved = !!saveResult.data;
            is_following = !!followResult.data;
        }

        // Log view (debounced - max 1 per user per 24hrs)
        if (user) {
            const dayAgo = new Date();
            dayAgo.setDate(dayAgo.getDate() - 1);

            const { data: recentView } = await supabase
                .from("post_views")
                .select("id")
                .eq("post_id", id)
                .eq("user_id", user.id)
                .gte("viewed_at", dayAgo.toISOString())
                .single();

            if (!recentView) {
                await supabase.from("post_views").insert({
                    post_id: id,
                    user_id: user.id,
                });

                // Increment view count
                await supabase
                    .from("posts")
                    .update({ views_count: post.views_count + 1 })
                    .eq("id", id);
            }
        }

        // Fetch additional images for the post
        const { data: additionalImages } = await supabase
            .from("post_images")
            .select("id, image_url, thumbnail_url, image_width, image_height, display_order")
            .eq("post_id", id)
            .order("display_order", { ascending: true });

        // Combine cover image with additional images
        const allImages = [
            {
                id: post.id,
                image_url: post.image_url,
                thumbnail_url: post.thumbnail_url,
                image_width: post.image_width,
                image_height: post.image_height,
                display_order: 0,
            },
            ...(additionalImages || []),
        ];

        return NextResponse.json({
            success: true,
            data: {
                ...post,
                user: {
                    ...post.users,
                    is_following,
                },
                users: undefined,
                is_liked,
                is_saved,
                is_owner: user?.id === post.user_id,
                images: allImages,
                images_count: allImages.length,
            },
        });
    } catch (error) {
        console.error("Get post error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// PATCH /api/posts/[id] - Update post
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        // Check ownership
        const { data: existingPost } = await supabase
            .from("posts")
            .select("user_id")
            .eq("id", id)
            .single();

        if (!existingPost || existingPost.user_id !== user.id) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "You can only edit your own posts" } },
                { status: 403 }
            );
        }

        const body = await request.json();
        const allowedFields = [
            "title", "description", "prompt_text", "negative_prompt",
            "ai_tool", "model_version", "category", "tags", "is_nsfw", "is_published"
        ];

        const updates: Record<string, unknown> = {};
        for (const field of allowedFields) {
            if (body[field] !== undefined) {
                updates[field] = body[field];
            }
        }

        const { data: post, error } = await supabase
            .from("posts")
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "UPDATE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: post,
            message: "Post updated successfully",
        });
    } catch (error) {
        console.error("Update post error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// DELETE /api/posts/[id] - Soft delete post
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        // Check ownership
        const { data: existingPost } = await supabase
            .from("posts")
            .select("user_id")
            .eq("id", id)
            .single();

        if (!existingPost || existingPost.user_id !== user.id) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "You can only delete your own posts" } },
                { status: 403 }
            );
        }

        // Soft delete
        const { error } = await supabase
            .from("posts")
            .update({ is_deleted: true })
            .eq("id", id);

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "DELETE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Post deleted successfully",
        });
    } catch (error) {
        console.error("Delete post error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
