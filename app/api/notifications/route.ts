import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/notifications - Get user's notifications
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");
        const unreadOnly = searchParams.get("unreadOnly") === "true";

        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        let query = supabase
            .from("notifications")
            .select(`
        id,
        notification_type,
        entity_type,
        entity_id,
        content,
        is_read,
        created_at,
        actor:users!actor_id (
          id,
          username,
          profile_picture_url
        )
      `)
            .eq("recipient_id", user.id)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (unreadOnly) {
            query = query.eq("is_read", false);
        }

        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: notifications, error } = await query;

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get unread count
        const { count: unreadCount } = await supabase
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .eq("recipient_id", user.id)
            .eq("is_read", false);

        const nextCursor = notifications && notifications.length === limit
            ? notifications[notifications.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: notifications || [],
            meta: {
                cursor: nextCursor,
                hasMore: !!nextCursor,
                unreadCount: unreadCount || 0,
            },
        });
    } catch (error) {
        console.error("Get notifications error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
