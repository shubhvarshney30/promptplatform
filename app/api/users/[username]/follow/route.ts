import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ username: string }>;
}

// POST /api/users/[username]/follow - Toggle follow
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to follow users" } },
                { status: 401 }
            );
        }

        // Get target user
        const { data: targetUser } = await supabase
            .from("users")
            .select("id, followers_count")
            .eq("username", username)
            .eq("is_active", true)
            .single();

        if (!targetUser) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "User not found" } },
                { status: 404 }
            );
        }

        // Can't follow yourself
        if (targetUser.id === user.id) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "You cannot follow yourself" } },
                { status: 400 }
            );
        }

        // Check if already following
        const { data: existingFollow } = await supabase
            .from("user_follows")
            .select("id")
            .eq("follower_id", user.id)
            .eq("following_id", targetUser.id)
            .single();

        if (existingFollow) {
            // Unfollow
            await supabase
                .from("user_follows")
                .delete()
                .eq("id", existingFollow.id);

            return NextResponse.json({
                success: true,
                data: {
                    is_following: false,
                    followers_count: Math.max(0, targetUser.followers_count - 1),
                },
                message: "Unfollowed successfully",
            });
        } else {
            // Follow
            await supabase
                .from("user_follows")
                .insert({
                    follower_id: user.id,
                    following_id: targetUser.id,
                });

            // Notification is created automatically via database trigger

            return NextResponse.json({
                success: true,
                data: {
                    is_following: true,
                    followers_count: targetUser.followers_count + 1,
                },
                message: "Followed successfully",
            });
        }
    } catch (error) {
        console.error("Follow error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// GET /api/users/[username]/follow - Check if following
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = await params;
        const supabase = await createServerSupabaseClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({
                success: true,
                data: { is_following: false },
            });
        }

        // Get target user ID
        const { data: targetUser } = await supabase
            .from("users")
            .select("id")
            .eq("username", username)
            .single();

        if (!targetUser) {
            return NextResponse.json({
                success: true,
                data: { is_following: false },
            });
        }

        const { data: follow } = await supabase
            .from("user_follows")
            .select("id")
            .eq("follower_id", user.id)
            .eq("following_id", targetUser.id)
            .single();

        return NextResponse.json({
            success: true,
            data: { is_following: !!follow },
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
