import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        // TODO: Invalidate refresh token
        // TODO: Clear session

        return NextResponse.json(
            {
                success: true,
                data: {
                    message: "Logged out successfully",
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
                    code: "LOGOUT_ERROR",
                    message: "Failed to logout",
                },
            },
            { status: 500 }
        );
    }
}
