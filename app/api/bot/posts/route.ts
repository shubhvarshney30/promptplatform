/**
 * Bot Posts API - For Telegram Scraper
 * Creates posts on behalf of a configured target user
 * Uses service role to bypass RLS
 */

import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

// Simple API key check (from environment)
function validateBotRequest(): boolean {
    const targetUserId = process.env.TELEGRAM_BOT_TARGET_USER_ID;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    return !!targetUserId && !!serviceRoleKey;
}

export async function POST(request: NextRequest) {
    try {
        if (!validateBotRequest()) {
            return NextResponse.json(
                { success: false, error: "Bot not configured. Check TELEGRAM_BOT_TARGET_USER_ID and SUPABASE_SERVICE_ROLE_KEY." },
                { status: 403 }
            );
        }

        const targetUserId = process.env.TELEGRAM_BOT_TARGET_USER_ID!;
        const supabase = createServiceRoleClient();

        // Verify target user exists
        const { data: user, error: userError } = await supabase
            .from("users")
            .select("id")
            .eq("id", targetUserId)
            .single();

        if (userError || !user) {
            return NextResponse.json(
                { success: false, error: "Target user not found. Check TELEGRAM_BOT_TARGET_USER_ID." },
                { status: 400 }
            );
        }

        const body = await request.json();
        const {
            title,
            description,
            image_url,
            prompt_text,
            negative_prompt,
            ai_tool,
            model_version,
            category,
            tags,
            source_channel_id,
            source_message_id,
            additional_images, // Array of { image_url, display_order }
        } = body;

        // Validate required fields
        if (!title || !prompt_text || !ai_tool || !image_url) {
            return NextResponse.json(
                { success: false, error: "title, prompt_text, ai_tool, and image_url required" },
                { status: 400 }
            );
        }

        // Create post
        const { data: post, error } = await supabase
            .from("posts")
            .insert({
                user_id: targetUserId,
                title,
                description: description || "",
                image_url,
                prompt_text,
                negative_prompt: negative_prompt || null,
                ai_tool,
                model_version: model_version || null,
                category: category || "other",
                tags: tags || [],
                is_nsfw: false,
                is_published: true,
                source_channel_id: source_channel_id || null,
                source_message_id: source_message_id || null,
            })
            .select("id, title")
            .single();

        if (error) {
            console.error("[Bot Posts] Creation error:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        // Insert additional images if provided
        let imagesCount = 1;
        if (additional_images && Array.isArray(additional_images) && additional_images.length > 0) {
            const imagesToInsert = additional_images.map((img: {
                image_url: string;
                display_order?: number;
            }, idx: number) => ({
                post_id: post.id,
                image_url: img.image_url,
                display_order: img.display_order ?? idx + 1,
            }));

            const { error: imagesError } = await supabase
                .from("post_images")
                .insert(imagesToInsert);

            if (imagesError) {
                console.error("[Bot Posts] Images insert error:", imagesError);
            } else {
                imagesCount += imagesToInsert.length;
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                id: post.id,
                title: post.title,
                images_count: imagesCount,
            },
        }, { status: 201 });

    } catch (error) {
        console.error("[Bot Posts] Error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
