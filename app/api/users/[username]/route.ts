import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
    params: { username: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { username } = params;

        // TODO: Fetch user by username
        // TODO: Fetch user stats (posts, followers, following)

        return NextResponse.json(
            {
                success: true,
                data: {
                    user: {
                        id: "user_id",
                        username,
                        bio: "AI artist exploring creativity",
                        profile_picture_url: null,
                        created_at: new Date().toISOString(),
                        is_creator: true,
                        posts_count: 42,
                        followers_count: 1234,
                        following_count: 89,
                    },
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
                    code: "USER_NOT_FOUND",
                    message: "User not found",
                },
            },
            { status: 404 }
        );
    }
}
