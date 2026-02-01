import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/posts - Get feed posts
export async function GET(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();
        const { searchParams } = new URL(request.url);

        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "20");
        const type = searchParams.get("type") || "home"; // home, trending, following
        const category = searchParams.get("category");
        const userId = searchParams.get("userId");

        // Get current user for personalization and engagement status
        const { data: { user } } = await supabase.auth.getUser();

        // Base query
        let query = supabase
            .from("posts")
            .select(`
        id,
        title,
        description,
        image_url,
        thumbnail_url,
        prompt_text,
        negative_prompt,
        ai_tool,
        model_version,
        category,
        tags,
        likes_count,
        comments_count,
        saves_count,
        views_count,
        is_nsfw,
        created_at,
        user_id,
        users!inner (
          id,
          username,
          profile_picture_url
        )
      `)
            .eq("is_published", true)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(limit);

        // Apply filters based on type
        if (type === "trending") {
            // Get timeRange from query params (default: week)
            const timeRange = searchParams.get("timeRange") || "week";

            // Calculate date threshold based on timeRange
            const dateThreshold = new Date();
            switch (timeRange) {
                case "today":
                    dateThreshold.setDate(dateThreshold.getDate() - 1);
                    break;
                case "week":
                    dateThreshold.setDate(dateThreshold.getDate() - 7);
                    break;
                case "month":
                    dateThreshold.setMonth(dateThreshold.getMonth() - 1);
                    break;
                case "all":
                    // No date filter for "all"
                    break;
                default:
                    dateThreshold.setDate(dateThreshold.getDate() - 7);
            }

            // Apply date filter for non-"all" timeRange
            if (timeRange !== "all") {
                query = query.gte("created_at", dateThreshold.toISOString());
            }

            // Sort by likes_count as primary (Supabase doesn't support computed columns)
            // We'll calculate virality score on the client side
            query = query.order("likes_count", { ascending: false });
        }

        if (type === "following" && user) {
            // Get followed users
            const { data: following } = await supabase
                .from("user_follows")
                .select("following_id")
                .eq("follower_id", user.id);

            if (following && following.length > 0) {
                const followingIds = following.map(f => f.following_id);
                query = query.in("user_id", followingIds);
            }
        }

        // Filter by category
        if (category) {
            query = query.eq("category", category);
        }

        // Filter by user
        if (userId) {
            query = query.eq("user_id", userId);
        }

        // Cursor-based pagination
        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: posts, error } = await query;

        if (error) {
            console.error("Posts fetch error:", error);
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get user's likes and saves for these posts
        let userLikes: string[] = [];
        let userSaves: string[] = [];

        if (user && posts && posts.length > 0) {
            const postIds = posts.map(p => p.id);

            const [likesResult, savesResult] = await Promise.all([
                supabase
                    .from("post_likes")
                    .select("post_id")
                    .eq("user_id", user.id)
                    .in("post_id", postIds),
                supabase
                    .from("post_saves")
                    .select("post_id")
                    .eq("user_id", user.id)
                    .in("post_id", postIds),
            ]);

            userLikes = likesResult.data?.map(l => l.post_id) || [];
            userSaves = savesResult.data?.map(s => s.post_id) || [];
        }

        // Transform posts with user interaction status
        const transformedPosts = posts?.map(post => ({
            ...post,
            user: post.users,
            users: undefined,
            is_liked: userLikes.includes(post.id),
            is_saved: userSaves.includes(post.id),
        })) || [];

        // Get next cursor
        const nextCursor = posts && posts.length === limit
            ? posts[posts.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: transformedPosts,
            meta: {
                cursor: nextCursor,
                hasMore: !!nextCursor,
            },
        });
    } catch (error) {
        console.error("Posts API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// POST /api/posts - Create a new post
export async function POST(request: NextRequest) {
    try {
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to create a post" } },
                { status: 401 }
            );
        }

        // Ensure user exists in users table (fix FK constraint issue)
        const { data: existingUser } = await supabase
            .from("users")
            .select("id")
            .eq("id", user.id)
            .single();

        if (!existingUser) {
            // Create user entry if it doesn't exist
            const username = user.user_metadata?.full_name?.toLowerCase().replace(/\s+/g, "_") ||
                user.email?.split("@")[0] ||
                `user_${user.id.slice(0, 8)}`;

            const { error: createUserError } = await supabase.from("users").insert({
                id: user.id,
                email: user.email,
                username,
                profile_picture_url: user.user_metadata?.avatar_url,
                auth_provider: user.app_metadata?.provider || "email",
            });

            if (createUserError) {
                console.error("Failed to create user:", createUserError);
                return NextResponse.json(
                    { success: false, error: { code: "USER_CREATE_ERROR", message: "Failed to create user profile" } },
                    { status: 500 }
                );
            }
        }

        const body = await request.json();
        const {
            title,
            description,
            image_url,
            image_width,
            image_height,
            thumbnail_url,
            prompt_text,
            negative_prompt,
            ai_tool,
            model_version,
            category,
            tags,
            is_nsfw,
            additional_images,
            // Telegram scraper source tracking
            source_channel_id,
            source_message_id,
        } = body;

        // Validate required fields
        if (!title || !prompt_text || !ai_tool || !image_url) {
            return NextResponse.json(
                { success: false, error: { code: "VALIDATION_ERROR", message: "Title, prompt, AI tool, and image are required" } },
                { status: 400 }
            );
        }

        // Create post
        const { data: post, error } = await supabase
            .from("posts")
            .insert({
                user_id: user.id,
                title,
                description,
                image_url,
                image_width,
                image_height,
                thumbnail_url,
                prompt_text,
                negative_prompt,
                ai_tool,
                model_version,
                category,
                tags: tags || [],
                is_nsfw: is_nsfw || false,
                // Telegram scraper source tracking
                source_channel_id: source_channel_id || null,
                source_message_id: source_message_id || null,
            })
            .select(`
        *,
        users (
          id,
          username,
          profile_picture_url
        )
      `)
            .single();

        if (error) {
            console.error("Post creation error:", error);
            return NextResponse.json(
                { success: false, error: { code: "CREATE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Insert additional images if provided
        if (additional_images && Array.isArray(additional_images) && additional_images.length > 0) {
            const imagesToInsert = additional_images.map((img: {
                image_url: string;
                image_width?: number;
                image_height?: number;
                thumbnail_url?: string;
                display_order: number;
            }) => ({
                post_id: post.id,
                image_url: img.image_url,
                image_width: img.image_width,
                image_height: img.image_height,
                thumbnail_url: img.thumbnail_url,
                display_order: img.display_order,
            }));

            const { error: imagesError } = await supabase
                .from("post_images")
                .insert(imagesToInsert);

            if (imagesError) {
                console.error("Failed to insert additional images:", imagesError);
                // Don't fail the whole request, just log the error
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                ...post,
                user: post.users,
                users: undefined,
                images_count: (additional_images?.length || 0) + 1,
            },
            message: "Post created successfully",
        }, { status: 201 });
    } catch (error) {
        console.error("Post creation API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
