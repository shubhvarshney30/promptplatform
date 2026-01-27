import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// POST /api/users/set-username - Set username for OAuth user
export async function POST(request: NextRequest) {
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
        const { username } = body;

        // Validate username
        if (!username || typeof username !== "string") {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Username is required" } },
                { status: 400 }
            );
        }

        const cleanUsername = username.toLowerCase().trim();

        if (cleanUsername.length < 3 || cleanUsername.length > 20) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Username must be 3-20 characters" } },
                { status: 400 }
            );
        }

        if (!/^[a-z0-9_]+$/.test(cleanUsername)) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Username can only contain letters, numbers, and underscores" } },
                { status: 400 }
            );
        }

        // Check if username is taken
        const { data: existingUser } = await supabase
            .from("users")
            .select("id")
            .eq("username", cleanUsername)
            .single();

        if (existingUser && existingUser.id !== user.id) {
            return NextResponse.json(
                { success: false, error: { code: "CONFLICT", message: "Username is already taken" } },
                { status: 409 }
            );
        }

        // Check if user profile exists
        const { data: userProfile } = await supabase
            .from("users")
            .select("id, username")
            .eq("id", user.id)
            .single();

        if (userProfile) {
            // Update existing profile
            const { error: updateError } = await supabase
                .from("users")
                .update({ username: cleanUsername })
                .eq("id", user.id);

            if (updateError) {
                console.error("Update username error:", updateError);
                return NextResponse.json(
                    { success: false, error: { code: "UPDATE_ERROR", message: "Failed to update username" } },
                    { status: 500 }
                );
            }
        } else {
            // Create new profile for OAuth user
            console.log("[set-username] Creating new profile for user:", user.id);
            const { error: insertError } = await supabase
                .from("users")
                .insert({
                    id: user.id,
                    email: user.email,
                    username: cleanUsername,
                    profile_picture_url: user.user_metadata?.avatar_url,
                    auth_provider: user.app_metadata?.provider || "google",
                    is_active: true,
                });

            if (insertError) {
                console.error("[set-username] Insert user error:", insertError);
                return NextResponse.json(
                    { success: false, error: { code: "INSERT_ERROR", message: "Failed to create profile" } },
                    { status: 500 }
                );
            }
            console.log("[set-username] Profile created successfully with username:", cleanUsername);
        }

        return NextResponse.json({
            success: true,
            data: {
                username: cleanUsername,
            },
            message: "Username set successfully",
        });
    } catch (error) {
        console.error("Set username error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
