/**
 * Duplicate Check API for Telegram Scraper
 * Checks if a post from a specific channel/message already exists
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const channelId = searchParams.get("channelId");
        const messageId = searchParams.get("messageId");

        if (!channelId || !messageId) {
            return NextResponse.json(
                { error: "channelId and messageId are required" },
                { status: 400 }
            );
        }

        const supabase = await createServerSupabaseClient();

        const { data, error } = await supabase
            .from("posts")
            .select("id")
            .eq("source_channel_id", channelId)
            .eq("source_message_id", parseInt(messageId, 10))
            .limit(1)
            .maybeSingle();

        if (error) {
            console.error("Duplicate check error:", error);
            return NextResponse.json({ exists: false });
        }

        return NextResponse.json({
            exists: !!data,
            postId: data?.id || null,
        });
    } catch (error) {
        console.error("Duplicate check error:", error);
        return NextResponse.json({ exists: false });
    }
}
