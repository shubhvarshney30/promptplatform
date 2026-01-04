import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, username } = body;

        // TODO: Validate input
        // TODO: Check if user already exists
        // TODO: Hash password
        // TODO: Create user in database
        // TODO: Send verification email
        // TODO: Generate JWT tokens

        return NextResponse.json(
            {
                success: true,
                data: {
                    user: {
                        id: "user_id",
                        email,
                        username,
                    },
                    message: "Account created successfully. Please verify your email.",
                },
                error: null,
            },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                data: null,
                error: {
                    code: "SIGNUP_ERROR",
                    message: "Failed to create account",
                },
            },
            { status: 500 }
        );
    }
}
