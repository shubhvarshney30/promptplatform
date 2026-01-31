import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/community/messages/[id]/like - Like a message
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in to like messages" } },
                { status: 401 }
            );
        }

        // Check if message exists
        const { data: message } = await supabase
            .from("community_messages")
            .select("id, likes_count")
            .eq("id", id)
            .single();

        if (!message) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Message not found" } },
                { status: 404 }
            );
        }

        // Try to insert like
        const { error } = await supabase
            .from("community_message_likes")
            .insert({
                message_id: id,
                user_id: user.id,
            });

        if (error) {
            if (error.code === "23505") {
                // Already liked
                return NextResponse.json(
                    { success: false, error: { code: "ALREADY_LIKED", message: "Already liked" } },
                    { status: 400 }
                );
            }
            throw error;
        }

        // Increment likes_count
        await supabase
            .from("community_messages")
            .update({ likes_count: message.likes_count + 1 })
            .eq("id", id);

        return NextResponse.json({
            success: true,
            data: { likes_count: message.likes_count + 1 },
            message: "Message liked",
        });
    } catch (error) {
        console.error("Like message error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// DELETE /api/community/messages/[id]/like - Unlike a message
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createServerSupabaseClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: { code: "UNAUTHORIZED", message: "Please sign in" } },
                { status: 401 }
            );
        }

        // Get message for current count
        const { data: message } = await supabase
            .from("community_messages")
            .select("id, likes_count")
            .eq("id", id)
            .single();

        if (!message) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Message not found" } },
                { status: 404 }
            );
        }

        // Delete like
        const { error } = await supabase
            .from("community_message_likes")
            .delete()
            .eq("message_id", id)
            .eq("user_id", user.id);

        if (error) {
            throw error;
        }

        // Decrement likes_count
        const newCount = Math.max(0, message.likes_count - 1);
        await supabase
            .from("community_messages")
            .update({ likes_count: newCount })
            .eq("id", id);

        return NextResponse.json({
            success: true,
            data: { likes_count: newCount },
            message: "Like removed",
        });
    } catch (error) {
        console.error("Unlike message error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
