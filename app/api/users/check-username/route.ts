import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/users/check-username - Check if username is available
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get("username");

        if (!username || username.length < 3 || username.length > 20) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Username must be 3-20 characters" } },
                { status: 400 }
            );
        }

        // Validate format
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return NextResponse.json(
                { success: false, error: { code: "BAD_REQUEST", message: "Invalid username format" } },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();

        // Check if username exists
        const { data: existingUser, error } = await supabase
            .from("users")
            .select("id")
            .eq("username", username.toLowerCase())
            .single();

        if (error && error.code !== "PGRST116") {
            // PGRST116 = no rows returned (which means available)
            console.error("Username check error:", error);
            return NextResponse.json(
                { success: false, error: { code: "SERVER_ERROR", message: "Failed to check username" } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                username: username.toLowerCase(),
                available: !existingUser,
            },
        });
    } catch (error) {
        console.error("Check username error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
