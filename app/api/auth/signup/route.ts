import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, username } = body;

        // Validate input
        if (!email || !password || !username) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "VALIDATION_ERROR", message: "Email, password, and username are required" },
                },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "VALIDATION_ERROR", message: "Password must be at least 6 characters" },
                },
                { status: 400 }
            );
        }

        if (username.length < 3) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "VALIDATION_ERROR", message: "Username must be at least 3 characters" },
                },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();

        // Check if username is already taken
        const { data: existingUsername } = await supabase
            .from("users")
            .select("id")
            .eq("username", username)
            .single();

        if (existingUsername) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "USERNAME_TAKEN", message: "This username is already taken" },
                },
                { status: 400 }
            );
        }

        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username,
                },
            },
        });

        if (authError) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "AUTH_ERROR", message: authError.message },
                },
                { status: 400 }
            );
        }

        if (!authData.user) {
            return NextResponse.json(
                {
                    success: false,
                    error: { code: "AUTH_ERROR", message: "Failed to create account" },
                },
                { status: 500 }
            );
        }

        // Create user profile in users table
        const { error: profileError } = await supabase.from("users").insert({
            id: authData.user.id,
            email,
            username,
            auth_provider: "email",
        });

        if (profileError) {
            console.error("Failed to create user profile:", profileError);
            // Don't fail completely - auth user was created, just log the error
        }

        return NextResponse.json(
            {
                success: true,
                data: {
                    user: {
                        id: authData.user.id,
                        email,
                        username,
                    },
                    message: authData.user.confirmed_at
                        ? "Account created successfully!"
                        : "Account created successfully. Please verify your email.",
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Signup error:", error);
        return NextResponse.json(
            {
                success: false,
                error: { code: "SIGNUP_ERROR", message: "Failed to create account" },
            },
            { status: 500 }
        );
    }
}
