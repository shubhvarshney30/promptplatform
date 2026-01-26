import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// GET /api/users/[username] - Get user profile
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const supabase = await createServerSupabaseClient();

        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();

        // Fetch user profile (without count columns - they don't exist)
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
        created_at
      `)
            .eq("username", username)
            .eq("is_active", true)
            .single();

        if (error || !profile) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // Get counts dynamically
        const [postsResult, followersResult, followingResult] = await Promise.all([
            supabase
                .from("posts")
                .select("id", { count: "exact", head: true })
                .eq("user_id", profile.id)
                .eq("is_published", true)
                .eq("is_deleted", false),
            supabase
                .from("user_follows")
                .select("id", { count: "exact", head: true })
                .eq("following_id", profile.id),
            supabase
                .from("user_follows")
                .select("id", { count: "exact", head: true })
                .eq("follower_id", profile.id),
        ]);

        // Check if current user is following this profile
        let is_following = false;
        let is_own_profile = false;

        if (currentUser) {
            is_own_profile = currentUser.id === profile.id;

            if (!is_own_profile) {
                const { data: follow } = await supabase
                    .from("user_follows")
                    .select("id")
                    .eq("follower_id", currentUser.id)
                    .eq("following_id", profile.id)
                    .single();

                is_following = !!follow;
            }
        }

        // Get recent posts
        const { data: recentPosts } = await supabase
            .from("posts")
            .select("id, title, image_url, thumbnail_url, likes_count, created_at")
            .eq("user_id", profile.id)
            .eq("is_published", true)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(6);

        return NextResponse.json({
            success: true,
            data: {
                ...profile,
                posts_count: postsResult.count || 0,
                followers_count: followersResult.count || 0,
                following_count: followingResult.count || 0,
                is_following,
                is_own_profile,
                recent_posts: recentPosts || [],
            },
        });
    } catch (error) {
        console.error("Get user error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// PATCH /api/users/[username] - Update user profile
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        // Check if updating own profile
        const { data: profile } = await supabase
            .from("users")
            .select("id")
            .eq("username", username)
            .single();

        if (!profile || profile.id !== user.id) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "Cannot update other users" } },
                { status: 403 }
            );
        }

        const body = await request.json();
        const allowedFields = ["bio", "website_url", "twitter_handle", "profile_picture_url"];
        const updateData: Record<string, unknown> = {};

        for (const field of allowedFields) {
            if (field in body) {
                updateData[field] = body[field];
            }
        }

        updateData.updated_at = new Date().toISOString();

        const { data: updated, error } = await supabase
            .from("users")
            .update(updateData)
            .eq("id", user.id)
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
            data: updated,
            message: "Profile updated successfully",
        });
    } catch (error) {
        console.error("Update user error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
