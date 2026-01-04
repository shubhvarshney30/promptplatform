import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // TODO: Validate input
        // TODO: Find user by email
        // TODO: Verify password
        // TODO: Generate JWT tokens
        // TODO: Update last_login_at

        return NextResponse.json(
            {
                success: true,
                data: {
                    user: {
                        id: "user_id",
                        email,
                        username: "username",
                    },
                    accessToken: "access_token",
                    refreshToken: "refresh_token",
                },
                error: null,
            },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                data: null,
                error: {
                    code: "LOGIN_ERROR",
                    message: "Invalid email or password",
                },
            },
            { status: 401 }
        );
    }
}
