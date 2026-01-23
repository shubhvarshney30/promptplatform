import { NextRequest, NextResponse } from "next/server";

// GET /api/posts/[id]/comments - Get comments for a post
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor") || "0";
        const limit = parseInt(searchParams.get("limit") || "20");

        // TODO: Fetch comments from database
        // TODO: Include user data

        const mockComments = Array.from({ length: Math.min(limit, 5) }, (_, i) => ({
            id: `comment_${i}`,
            post_id: id,
            user_id: `user_${i}`,
            content: `This is a great prompt! Love the detail. Comment ${i}`,
            is_edited: false,
            created_at: new Date().toISOString(),
            user: {
                id: `user_${i}`,
                username: `commenter_${i}`,
                profile_picture_url: null,
            },
        }));

        return NextResponse.json(
            {
                success: true,
                data: mockComments,
                meta: {
                    cursor: String(parseInt(cursor) + limit),
                    hasMore: false,
                },
                error: null,
            },
            { status: 200 }
        );
    } catch (error) {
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
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { content } = body;

        // TODO: Validate input
        // TODO: Get current user
        // TODO: Create comment in database
        // TODO: Increment post comments_count
        // TODO: Create notification for post owner

        return NextResponse.json(
            {
                success: true,
                data: {
                    comment: {
                        id: "new_comment_id",
                        post_id: id,
                        content,
                        is_edited: false,
                        created_at: new Date().toISOString(),
                    },
                    message: "Comment added successfully",
                },
                error: null,
            },
            { status: 201 }
        );
    } catch (error) {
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
