import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/posts/[id]/comments - Get comments for a post
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");

        const supabase = await createServerSupabaseClient();

        // Build query for comments with user data
        let query = supabase
            .from("comments")
            .select(`
                id,
                post_id,
                user_id,
                parent_comment_id,
                content,
                is_edited,
                likes_count,
                created_at,
                updated_at,
                user:users!comments_user_id_fkey (
                    id,
                    username,
                    display_name,
                    profile_picture_url
                )
            `)
            .eq("post_id", postId)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(limit);

        // Apply cursor for pagination
        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: comments, error } = await query;

        if (error) {
            console.error("Comments fetch error:", error);
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "COMMENTS_ERROR",
                        message: "Failed to fetch comments",
                    },
                },
                { status: 500 }
            );
        }

        // Determine if there are more comments
        const hasMore = comments && comments.length === limit;
        const nextCursor = hasMore && comments.length > 0
            ? comments[comments.length - 1].created_at
            : null;

        return NextResponse.json(
            {
                success: true,
                data: comments || [],
                meta: {
                    cursor: nextCursor,
                    hasMore,
                },
                error: null,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Comments error:", error);
        return NextResponse.json(
            {
                success: false,
                data: null,
                error: {
                    code: "COMMENTS_ERROR",
                    message: "Failed to fetch comments",
                },
            },
            { status: 500 }
        );
    }
}

// POST /api/posts/[id]/comments - Create a comment
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: postId } = await params;
        const body = await request.json();
        const { content, parent_comment_id } = body;

        // Validate content
        if (!content || typeof content !== "string" || content.trim().length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "INVALID_INPUT",
                        message: "Comment content is required",
                    },
                },
                { status: 400 }
            );
        }

        // Limit comment length
        if (content.length > 2000) {
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "INVALID_INPUT",
                        message: "Comment must be 2000 characters or less",
                    },
                },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Please sign in to comment",
                    },
                },
                { status: 401 }
            );
        }

        // Verify post exists
        const { data: post } = await supabase
            .from("posts")
            .select("id, user_id")
            .eq("id", postId)
            .eq("is_deleted", false)
            .single();

        if (!post) {
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "NOT_FOUND",
                        message: "Post not found",
                    },
                },
                { status: 404 }
            );
        }

        // If replying to a comment, verify parent exists
        if (parent_comment_id) {
            const { data: parentComment } = await supabase
                .from("comments")
                .select("id")
                .eq("id", parent_comment_id)
                .eq("post_id", postId)
                .eq("is_deleted", false)
                .single();

            if (!parentComment) {
                return NextResponse.json(
                    {
                        success: false,
                        data: null,
                        error: {
                            code: "NOT_FOUND",
                            message: "Parent comment not found",
                        },
                    },
                    { status: 404 }
                );
            }
        }

        // Create the comment
        const { data: comment, error: insertError } = await supabase
            .from("comments")
            .insert({
                post_id: postId,
                user_id: user.id,
                parent_comment_id: parent_comment_id || null,
                content: content.trim(),
            })
            .select(`
                id,
                post_id,
                user_id,
                parent_comment_id,
                content,
                is_edited,
                likes_count,
                created_at,
                updated_at,
                user:users!comments_user_id_fkey (
                    id,
                    username,
                    display_name,
                    profile_picture_url
                )
            `)
            .single();

        if (insertError) {
            console.error("Comment insert error:", insertError);
            return NextResponse.json(
                {
                    success: false,
                    data: null,
                    error: {
                        code: "COMMENT_ERROR",
                        message: "Failed to create comment",
                    },
                },
                { status: 500 }
            );
        }

        // Note: The post's comments_count is automatically updated by database trigger
        // Note: Notification is created automatically via database trigger

        return NextResponse.json(
            {
                success: true,
                data: {
                    comment,
                    message: "Comment added successfully",
                },
                error: null,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Comment error:", error);
        return NextResponse.json(
            {
                success: false,
                data: null,
                error: {
                    code: "COMMENT_ERROR",
                    message: "Failed to add comment",
                },
            },
            { status: 500 }
        );
    }
}
