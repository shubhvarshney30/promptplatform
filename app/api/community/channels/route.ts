import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/community/channels - List all community channels
export async function GET() {
    try {
        const supabase = await createServerSupabaseClient();

        // Get all active channels with stats
        const { data: channels, error } = await supabase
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
            .eq("is_active", true)
            .order("message_count", { ascending: false });

        if (error) {
            console.error("Channels fetch error:", error);
            return NextResponse.json(
                { success: false, error: { code: "FETCH_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        // Get online count for each channel (users active in last 5 minutes)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

        const { data: onlineCounts } = await supabase
            .from("community_channel_members")
            .select("channel_id")
            .gte("last_seen_at", fiveMinutesAgo);

        // Count online users per channel
        const onlineByChannel: Record<string, number> = {};
        if (onlineCounts) {
            onlineCounts.forEach(member => {
                onlineByChannel[member.channel_id] = (onlineByChannel[member.channel_id] || 0) + 1;
            });
        }

        // Attach online counts to channels
        const channelsWithOnline = channels?.map(channel => ({
            ...channel,
            online_count: onlineByChannel[channel.id] || 0,
        }));

        return NextResponse.json({
            success: true,
            data: channelsWithOnline,
        });
    } catch (error) {
        console.error("Channels API error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
