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

        // Get user profile (without count columns - they don't exist)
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
        show_liked_posts,
        created_at
      `)
            .eq("id", user.id)
            .single();

        if (error || !profile) {
            // User exists in auth but not in users table - create the profile
            const generatedUsername = user.user_metadata?.full_name?.toLowerCase().replace(/\s+/g, "_") ||
                user.email?.split("@")[0] ||
                `user_${user.id.slice(0, 8)}`;

            const { data: newProfile, error: createError } = await supabase
                .from("users")
                .insert({
                    id: user.id,
                    email: user.email,
                    username: generatedUsername,
                    profile_picture_url: user.user_metadata?.avatar_url,
                    auth_provider: user.app_metadata?.provider || "email",
                    is_active: true,
                })
                .select()
                .single();

            if (createError) {
                console.error("Failed to create user profile:", createError);
                // Return fallback data if creation fails
                return NextResponse.json({
                    success: true,
                    data: {
                        id: user.id,
                        email: user.email,
                        username: generatedUsername,
                        profile_picture_url: user.user_metadata?.avatar_url,
                        needs_profile_setup: true,
                        posts_count: 0,
                        followers_count: 0,
                        following_count: 0,
                    },
                });
            }

            // Return the newly created profile
            return NextResponse.json({
                success: true,
                data: {
                    ...newProfile,
                    posts_count: 0,
                    followers_count: 0,
                    following_count: 0,
                    unread_notifications: 0,
                },
            });
        }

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
