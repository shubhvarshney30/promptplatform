import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// GET /api/users/[username] - Get user profile
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        console.log("Fetching profile for username:", username);

        const supabase = await createServerSupabaseClient();

        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();

        // Fetch user profile - simple query without is_active filter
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
            .eq("username", username)
            .single();

        console.log("Profile query result:", { profile: !!profile, error: error?.message });

        // If user is deactivated, return not found
        if (profile && profile.is_active === false) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // If not found, try to create for current user if it's their own profile
        if (error || !profile) {

            // If current user exists and this might be their profile, try to create
            if (currentUser) {
                const possibleUsername = currentUser.user_metadata?.full_name?.toLowerCase().replace(/\s+/g, "_") ||
                    currentUser.email?.split("@")[0] ||
                    `user_${currentUser.id.slice(0, 8)}`;

                if (username === possibleUsername || currentUser.user_metadata?.username === username) {
                    // Check if user exists by ID
                    const { data: existingUser } = await supabase
                        .from("users")
                        .select("*")
                        .eq("id", currentUser.id)
                        .single();

                    if (existingUser) {
                        // User exists with different username, return their profile
                        const [postsResult, followersResult, followingResult] = await Promise.all([
                            supabase.from("posts").select("id", { count: "exact", head: true })
                                .eq("user_id", existingUser.id).eq("is_published", true).eq("is_deleted", false),
                            supabase.from("user_follows").select("id", { count: "exact", head: true })
                                .eq("following_id", existingUser.id),
                            supabase.from("user_follows").select("id", { count: "exact", head: true })
                                .eq("follower_id", existingUser.id),
                        ]);

                        return NextResponse.json({
                            success: true,
                            data: {
                                ...existingUser,
                                posts_count: postsResult.count || 0,
                                followers_count: followersResult.count || 0,
                                following_count: followingResult.count || 0,
                                is_following: false,
                                is_own_profile: true,
                                recent_posts: [],
                            },
                        });
                    } else {
                        // Create new user profile
                        const { data: newUser, error: createError } = await supabase
                            .from("users")
                            .insert({
                                id: currentUser.id,
                                email: currentUser.email,
                                username: username,
                                profile_picture_url: currentUser.user_metadata?.avatar_url,
                                auth_provider: currentUser.app_metadata?.provider || "email",
                            })
                            .select()
                            .single();

                        if (newUser) {
                            return NextResponse.json({
                                success: true,
                                data: {
                                    ...newUser,
                                    posts_count: 0,
                                    followers_count: 0,
                                    following_count: 0,
                                    is_following: false,
                                    is_own_profile: true,
                                    recent_posts: [],
                                },
                            });
                        }
                    }
                }
            }

            console.log("User not found:", username, "Error:", error?.message);
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // User found - get counts dynamically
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

        // Get recent posts - with debug logging
        const { data: recentPosts, error: postsError } = await supabase
            .from("posts")
            .select("id, title, image_url, thumbnail_url, likes_count, comments_count, created_at")
            .eq("user_id", profile.id)
            .eq("is_published", true)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(18); // Initial batch for Instagram-style loading

        console.log("Recent posts query:", {
            userId: profile.id,
            count: recentPosts?.length || 0,
            error: postsError?.message,
            posts: recentPosts
        });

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
