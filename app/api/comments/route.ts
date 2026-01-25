import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/comments - Get comments for a post
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const postId = searchParams.get("postId");
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");

        if (!postId) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "postId is required" } },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();

        let query = supabase
            .from("comments")
            .select(`
        id,
        content,
        is_edited,
        created_at,
        user_id,
        parent_comment_id,
        users (
          id,
          username,
          profile_picture_url
        )
      `)
            .eq("post_id", postId)
            .eq("is_deleted", false)
            .is("parent_comment_id", null) // Only top-level comments
            .order("created_at", { ascending: false })
            .limit(limit);

        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: comments, error } = await query;

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get replies for each comment
        const commentsWithReplies = await Promise.all(
            (comments || []).map(async (comment) => {
                const { data: replies } = await supabase
                    .from("comments")
                    .select(`
            id,
            content,
            is_edited,
            created_at,
            user_id,
            users (
              id,
              username,
              profile_picture_url
            )
          `)
                    .eq("parent_comment_id", comment.id)
                    .eq("is_deleted", false)
                    .order("created_at", { ascending: true })
                    .limit(3);

                return {
                    ...comment,
                    user: comment.users,
                    users: undefined,
                    replies: replies?.map(r => ({
                        ...r,
                        user: r.users,
                        users: undefined,
                    })) || [],
                };
            })
        );

        const nextCursor = comments && comments.length === limit
            ? comments[comments.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: commentsWithReplies,
            meta: {
                cursor: nextCursor,
                hasMore: !!nextCursor,
            },
        });
    } catch (error) {
        console.error("Get comments error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// POST /api/comments - Create a comment
export async function POST(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to comment" } },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { postId, content, parentCommentId } = body;

        if (!postId || !content) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "postId and content are required" } },
                { status: 400 }
            );
        }

        // Check if post exists
        const { data: post } = await supabase
            .from("posts")
            .select("id")
            .eq("id", postId)
            .eq("is_deleted", false)
            .single();

        if (!post) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Post not found" } },
                { status: 404 }
            );
        }

        // Create comment
        const { data: comment, error } = await supabase
            .from("comments")
            .insert({
                post_id: postId,
                user_id: user.id,
                content,
                parent_comment_id: parentCommentId || null,
            })
            .select(`
        *,
        users (
          id,
          username,
          profile_picture_url
        )
      `)
            .single();

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "CREATE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Notification is created automatically via database trigger

        return NextResponse.json({
            success: true,
            data: {
                ...comment,
                user: comment.users,
                users: undefined,
            },
            message: "Comment added successfully",
        }, { status: 201 });
    } catch (error) {
        console.error("Create comment error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
