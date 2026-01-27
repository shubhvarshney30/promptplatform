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

        console.log("[/api/users/me] Fetching profile for user:", user.id, user.email);

        // Get user profile - only select columns that exist in the database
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
                is_active,
                created_at
            `)
            .eq("id", user.id)
            .single();

        console.log("[/api/users/me] Profile result:", {
            found: !!profile,
            username: profile?.username,
            error: error?.message
        });

        if (error || !profile) {
            // User exists in auth but not in users table
            console.log("[/api/users/me] No profile found, returning needs_username: true");
            return NextResponse.json({
                success: true,
                data: {
                    id: user.id,
                    email: user.email,
                    username: null,
                    profile_picture_url: user.user_metadata?.avatar_url,
                    needs_username: true,
                    posts_count: 0,
                    followers_count: 0,
                    following_count: 0,
                },
            });
        }

        // Check if user has a valid username
        // needs_username is true only if username is missing or empty
        // We don't redirect existing users with "user_" prefix - they can update later if they want
        const needsUsername = !profile.username || profile.username.trim() === "";

        // Get counts dynamically
        const [postsResult, followersResult, followingResult, notificationsResult] = await Promise.all([
            supabase
                .from("posts")
                .select("id", { count: "exact", head: true })
                .eq("user_id", user.id)
                .eq("is_published", true)
                .eq("is_deleted", false),
            supabase
                .from("user_follows")
                .select("id", { count: "exact", head: true })
                .eq("following_id", user.id),
            supabase
                .from("user_follows")
                .select("id", { count: "exact", head: true })
                .eq("follower_id", user.id),
            supabase
                .from("notifications")
                .select("id", { count: "exact", head: true })
                .eq("recipient_id", user.id)
                .eq("is_read", false),
        ]);

        return NextResponse.json({
            success: true,
            data: {
                ...profile,
                needs_username: needsUsername,
                posts_count: postsResult.count || 0,
                followers_count: followersResult.count || 0,
                following_count: followingResult.count || 0,
                unread_notifications: notificationsResult.count || 0,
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
