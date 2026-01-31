import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ slug: string }>;
}

// GET /api/community/channels/[slug] - Get channel details
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { slug } = await params;
        const supabase = await createServerSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();

        // Get channel by slug
        const { data: channel, error } = await supabase
            .from("community_channels")
            .select(`
                id,
                name,
                slug,
                description,
                icon,
                member_count,
                message_count,
                is_active
            `)
            .eq("slug", slug)
            .eq("is_active", true)
            .single();

        if (error || !channel) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Channel not found" } },
                { status: 404 }
            );
        }

        // Get online count (users active in last 5 minutes)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

        const { count: onlineCount } = await supabase
            .from("community_channel_members")
            .select("*", { count: "exact", head: true })
            .eq("channel_id", channel.id)
            .gte("last_seen_at", fiveMinutesAgo);

        // Get pinned messages
        const { data: pinnedMessages } = await supabase
            .from("community_messages")
            .select(`
                id,
                content,
                created_at,
                user_id,
                users (
                    id,
                    username,
                    profile_picture_url
                )
            `)
            .eq("channel_id", channel.id)
            .eq("is_pinned", true)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })
            .limit(10);

        // Update member's last_seen if authenticated
        if (user) {
            await supabase
                .from("community_channel_members")
                .upsert({
                    channel_id: channel.id,
                    user_id: user.id,
                    last_seen_at: new Date().toISOString(),
                }, { onConflict: "channel_id,user_id" });
        }

        return NextResponse.json({
            success: true,
            data: {
                ...channel,
                online_count: onlineCount || 0,
                pinned_messages: pinnedMessages?.map(msg => {
                    const userData = Array.isArray(msg.users) ? msg.users[0] : msg.users;
                    return {
                        ...msg,
                        user: userData,
                        users: undefined,
                    };
                }) || [],
            },
        });
    } catch (error) {
        console.error("Channel API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
