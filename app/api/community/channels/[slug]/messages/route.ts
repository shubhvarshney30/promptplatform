import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ slug: string }>;
}

// GET /api/community/channels/[slug]/messages - Get messages for a channel
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { slug } = await params;
        const { searchParams } = new URL(request.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "50");
        const parentId = searchParams.get("parentId"); // For thread replies

        const supabase = await createServerSupabaseClient();

        // Get channel ID from slug
        const { data: channel } = await supabase
            .from("community_channels")
            .select("id")
            .eq("slug", slug)
            .single();

        if (!channel) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Channel not found" } },
                { status: 404 }
            );
        }

        // Build query for messages
        let query = supabase
            .from("community_messages")
            .select(`
                id,
                content,
                image_url,
                is_pinned,
                is_edited,
                likes_count,
                replies_count,
                created_at,
                updated_at,
                parent_message_id,
                user_id,
                users (
                    id,
                    username,
                    profile_picture_url
                )
            `)
            .eq("channel_id", channel.id)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(limit);

        // Filter by parent for thread replies, or get top-level messages
        if (parentId) {
            query = query.eq("parent_message_id", parentId);
        } else {
            query = query.is("parent_message_id", null);
        }

        // Cursor-based pagination
        if (cursor) {
            query = query.lt("created_at", cursor);
        }

        const { data: messages, error } = await query;

        if (error) {
            console.error("Messages fetch error:", error);
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get current user from auth
        const { data: { user } } = await supabase.auth.getUser();

        // Get likes for current user
        let userLikes: string[] = [];
        if (user && messages && messages.length > 0) {
            const messageIds = messages.map(m => m.id);
            const { data: likes } = await supabase
                .from("community_message_likes")
                .select("message_id")
                .eq("user_id", user.id)
                .in("message_id", messageIds);

            userLikes = likes?.map(l => l.message_id) || [];
        }

        // Format response
        const formattedMessages = messages?.map(msg => {
            // Handle Supabase relation - can be object or array
            const userData = Array.isArray(msg.users) ? msg.users[0] : msg.users;
            return {
                id: msg.id,
                content: msg.content,
                image_url: msg.image_url,
                is_pinned: msg.is_pinned,
                is_edited: msg.is_edited,
                likes_count: msg.likes_count,
                replies_count: msg.replies_count,
                created_at: msg.created_at,
                parent_message_id: msg.parent_message_id,
                is_liked: userLikes.includes(msg.id),
                is_own: user?.id === msg.user_id,
                user: {
                    id: userData?.id,
                    username: userData?.username,
                    profile_picture_url: userData?.profile_picture_url,
                },
            };
        });

        // Get next cursor
        const nextCursor = messages && messages.length === limit
            ? messages[messages.length - 1].created_at
            : null;

        return NextResponse.json({
            success: true,
            data: formattedMessages,
            pagination: {
                nextCursor,
                hasMore: !!nextCursor,
            },
        });
    } catch (error) {
        console.error("Messages API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// POST /api/community/channels/[slug]/messages - Send a message
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { slug } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to send messages" } },
                { status: 401 }
            );
        }

        // Get channel ID from slug
        const { data: channel } = await supabase
            .from("community_channels")
            .select("id")
            .eq("slug", slug)
            .single();

        if (!channel) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Channel not found" } },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { content, image_url, parent_message_id } = body;

        // Validate content
        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { success: false, error: { code: "VALIDATION_ERROR", message: "Message cannot be empty" } },
                { status: 400 }
            );
        }

        if (content.length > 2000) {
            return NextResponse.json(
                { success: false, error: { code: "VALIDATION_ERROR", message: "Message too long (max 2000 characters)" } },
                { status: 400 }
            );
        }

        // Create message
        const { data: message, error } = await supabase
            .from("community_messages")
            .insert({
                channel_id: channel.id,
                user_id: user.id,
                content: content.trim(),
                image_url: image_url || null,
                parent_message_id: parent_message_id || null,
            })
            .select(`
                id,
                content,
                image_url,
                is_pinned,
                is_edited,
                likes_count,
                replies_count,
                created_at,
                parent_message_id,
                user_id,
                users (
                    id,
                    username,
                    profile_picture_url
                )
            `)
            .single();

        if (error) {
            console.error("Message creation error:", error);
            return NextResponse.json(
                { success: false, error: { code: "CREATE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Update channel message count
        await supabase.rpc("increment_channel_message_count", { channel_id: channel.id });

        // If reply, update parent's replies_count
        if (parent_message_id) {
            await supabase.rpc("increment_message_replies_count", { message_id: parent_message_id });
        }

        // Update member's last_seen
        await supabase
            .from("community_channel_members")
            .upsert({
                channel_id: channel.id,
                user_id: user.id,
                last_seen_at: new Date().toISOString(),
            }, { onConflict: "channel_id,user_id" });

        // Handle Supabase relation - can be object or array
        const userData = Array.isArray(message.users) ? message.users[0] : message.users;

        return NextResponse.json({
            success: true,
            data: {
                id: message.id,
                content: message.content,
                image_url: message.image_url,
                is_pinned: message.is_pinned,
                is_edited: message.is_edited,
                likes_count: message.likes_count,
                replies_count: message.replies_count,
                created_at: message.created_at,
                parent_message_id: message.parent_message_id,
                is_liked: false,
                is_own: true,
                user: {
                    id: userData?.id,
                    username: userData?.username,
                    profile_picture_url: userData?.profile_picture_url,
                },
            },
            message: "Message sent",
        }, { status: 201 });
    } catch (error) {
        console.error("Message API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
