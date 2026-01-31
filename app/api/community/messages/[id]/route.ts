import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// PATCH /api/community/messages/[id] - Edit a message
export async function PATCH(request: NextRequest, { params }: RouteParams) {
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

        // Get message and verify ownership
        const { data: message } = await supabase
            .from("community_messages")
            .select("id, user_id")
            .eq("id", id)
            .single();

        if (!message) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Message not found" } },
                { status: 404 }
            );
        }

        if (message.user_id !== user.id) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "You can only edit your own messages" } },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { content } = body;

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { success: false, error: { code: "VALIDATION_ERROR", message: "Message cannot be empty" } },
                { status: 400 }
            );
        }

        const { data: updated, error } = await supabase
            .from("community_messages")
            .update({
                content: content.trim(),
                is_edited: true,
                updated_at: new Date().toISOString(),
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "UPDATE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: updated,
            message: "Message updated",
        });
    } catch (error) {
        console.error("Edit message error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}

// DELETE /api/community/messages/[id] - Delete a message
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

        // Get message and verify ownership
        const { data: message } = await supabase
            .from("community_messages")
            .select("id, user_id, channel_id")
            .eq("id", id)
            .single();

        if (!message) {
            return NextResponse.json(
                { success: false, error: { code: "NOT_FOUND", message: "Message not found" } },
                { status: 404 }
            );
        }

        // Check if user is owner or moderator
        const { data: moderator } = await supabase
            .from("community_moderators")
            .select("id")
            .eq("channel_id", message.channel_id)
            .eq("user_id", user.id)
            .single();

        if (message.user_id !== user.id && !moderator) {
            return NextResponse.json(
                { success: false, error: { code: "FORBIDDEN", message: "You can only delete your own messages" } },
                { status: 403 }
            );
        }

        // Soft delete
        const { error } = await supabase
            .from("community_messages")
            .update({ is_deleted: true })
            .eq("id", id);

        if (error) {
            return NextResponse.json(
                { success: false, error: { code: "DELETE_ERROR", message: error.message } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Message deleted",
        });
    } catch (error) {
        console.error("Delete message error:", error);
        return NextResponse.json(
            { success: false, error: { code: "SERVER_ERROR", message: "Internal server error" } },
            { status: 500 }
        );
    }
}
