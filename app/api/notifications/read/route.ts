import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// PATCH /api/notifications/read - Mark notifications as read
export async function PATCH(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { notificationIds, markAll } = body;

        if (markAll) {
            // Mark all as read
            const { error } = await supabase
                .from("notifications")
                .update({ is_read: true })
                .eq("recipient_id", user.id)
                .eq("is_read", false);

            if (error) {
                return NextResponse.json(
                    { success: false, error: { code: "UPDATE_ERROR", message: error.message } },
                    { status: 500 }
                );
            }

            return NextResponse.json({
                success: true,
                message: "All notifications marked as read",
            });
        } else if (notificationIds && Array.isArray(notificationIds)) {
            // Mark specific notifications as read
            const { error } = await supabase
                .from("notifications")
                .update({ is_read: true })
                .eq("recipient_id", user.id)
                .in("id", notificationIds);

            if (error) {
                return NextResponse.json(
                    { success: false, error: { code: "UPDATE_ERROR", message: error.message } },
                    { status: 500 }
                );
            }

            return NextResponse.json({
                success: true,
                message: "Notifications marked as read",
            });
        } else {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "notificationIds or markAll required" } },
                { status: 400 }
            );
        }
    } catch (error) {
        console.error("Mark read error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
