import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor") || "0";
        const limit = parseInt(searchParams.get("limit") || "50");

        // TODO: Get current user
        // TODO: Fetch notifications from database

        const mockNotifications = [
            {
                id: "notif_1",
                notification_type: "like",
                actor: { id: "user_1", username: "alice" },
                entity_type: "post",
                entity_id: "post_1",
                content: "liked your post",
                is_read: false,
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            },
            {
                id: "notif_2",
                notification_type: "comment",
                actor: { id: "user_2", username: "bob" },
                entity_type: "post",
                entity_id: "post_1",
                content: "commented on your post",
                is_read: false,
                created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
            },
            {
                id: "notif_3",
                notification_type: "follow",
                actor: { id: "user_3", username: "charlie" },
                content: "started following you",
                is_read: true,
                created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            },
        ];

        return NextResponse.json(
            {
                success: true,
                data: mockNotifications,
                meta: {
                    unread_count: 2,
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
                    code: "NOTIFICATIONS_ERROR",
                    message: "Failed to fetch notifications",
                },
            },
            { status: 500 }
        );
    }
}
