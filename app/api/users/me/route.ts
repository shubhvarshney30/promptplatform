import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/users/me - Get current user
export async function GET(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Not signed in" } },
                { status: 401 }
            );
        }

        // Get user profile
        const { data: profile, error } = await supabase
            .from("users")
            .select(`
        id,
        username,
        email,
        profile_picture_url,
        bio,
        website_url,
        twitter_handle,
        is_creator,
        verified_badge,
        posts_count,
        followers_count,
        following_count,
        show_liked_posts,
        created_at
      `)
            .eq("id", user.id)
            .single();

        if (error || !profile) {
            // User exists in auth but not in users table - might need to create
            return NextResponse.json({
                success: true,
                data: {
                    id: user.id,
                    email: user.email,
                    username: user.user_metadata?.username,
                    profile_picture_url: user.user_metadata?.avatar_url,
                    needs_profile_setup: true,
                },
            });
        }

        // Get unread notifications count
        const { count: unreadNotifications } = await supabase
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .eq("recipient_id", user.id)
            .eq("is_read", false);

        return NextResponse.json({
            success: true,
            data: {
                ...profile,
                unread_notifications: unreadNotifications || 0,
            },
        });
    } catch (error) {
        console.error("Get current user error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
