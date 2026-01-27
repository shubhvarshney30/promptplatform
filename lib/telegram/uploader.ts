/**
 * Uploader Service for PromptGo
 * Refactored with better error handling and validation
 */

import { uploadImage } from "@/lib/cloudinary";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getConfig, hasTargetUser } from "./config";
import type { QueueItem, GeneratedMetadata } from "./types";

// Result types
interface UploadResult {
    success: boolean;
    url?: string;
    error?: string;
}

interface PostResult {
    success: boolean;
    postId?: string;
    error?: string;
}

/**
 * Validate queue item has required data
 */
function validateItem(item: QueueItem): string | null {
    if (!item.metadata) {
        return "No metadata generated";
    }
    if (!item.message.imageBuffer) {
        return "No image buffer";
    }
    if (!item.message.promptText) {
        return "No prompt text";
    }
    return null;
}

/**
 * Upload image buffer to Cloudinary
 */
async function uploadToCloudinary(buffer: Buffer): Promise<UploadResult> {
    try {
        // Detect mime type from buffer magic bytes
        let mimeType = "image/jpeg";
        if (buffer[0] === 0x89 && buffer[1] === 0x50) {
            mimeType = "image/png";
        } else if (buffer[0] === 0x47 && buffer[1] === 0x49) {
            mimeType = "image/gif";
        } else if (buffer[0] === 0x52 && buffer[1] === 0x49) {
            mimeType = "image/webp";
        }

        const base64 = `data:${mimeType};base64,${buffer.toString("base64")}`;
        const result = await uploadImage(base64, "postImage");

        if (result.success && result.data?.url) {
            return { success: true, url: result.data.url };
        }

        return { success: false, error: result.error || "Upload failed" };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed";
        console.error("[Uploader] Cloudinary error:", message);
        return { success: false, error: message };
    }
}

/**
 * Create post in Supabase
 */
async function createPost(data: {
    userId: string;
    title: string;
    description: string;
    imageUrl: string;
    promptText: string;
    negativePrompt?: string;
    aiTool: string;
    modelVersion?: string;
    category: string;
    tags: string[];
}): Promise<PostResult> {
    try {
        const supabase = await createServerSupabaseClient();

        // Verify user exists
        const { data: user, error: userError } = await supabase
            .from("users")
            .select("id")
            .eq("id", data.userId)
            .single();

        if (userError || !user) {
            return { success: false, error: "Target user not found in database" };
        }

        // Create post
        const { data: post, error } = await supabase
            .from("posts")
            .insert({
                user_id: data.userId,
                title: data.title,
                description: data.description,
                image_url: data.imageUrl,
                prompt_text: data.promptText,
                negative_prompt: data.negativePrompt || null,
                ai_tool: data.aiTool,
                model_version: data.modelVersion || null,
                category: data.category,
                tags: data.tags,
                is_published: true,
                is_nsfw: false,
            })
            .select("id")
            .single();

        if (error) {
            console.error("[Uploader] Supabase error:", error.message);
            return { success: false, error: error.message };
        }

        return { success: true, postId: post.id };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Post creation failed";
        console.error("[Uploader] Create post error:", message);
        return { success: false, error: message };
    }
}

/**
 * Process a queue item: upload image and create post
 */
export async function processQueueItem(item: QueueItem): Promise<PostResult> {
    // Validate item
    const validationError = validateItem(item);
    if (validationError) {
        return { success: false, error: validationError };
    }

    // Check target user config
    if (!hasTargetUser()) {
        return { success: false, error: "TELEGRAM_BOT_TARGET_USER_ID not configured" };
    }

    const config = getConfig();
    const { message, metadata } = item;
    const meta = metadata as GeneratedMetadata;

    console.log(`[Uploader] Processing: "${meta.title}"`);

    // Step 1: Upload image
    console.log("[Uploader] Uploading to Cloudinary...");
    const uploadResult = await uploadToCloudinary(message.imageBuffer!);

    if (!uploadResult.success || !uploadResult.url) {
        return { success: false, error: uploadResult.error };
    }

    console.log(`[Uploader] Uploaded: ${uploadResult.url}`);

    // Step 2: Create post
    console.log("[Uploader] Creating post...");
    const postResult = await createPost({
        userId: config.targetUserId,
        title: meta.title,
        description: meta.description,
        imageUrl: uploadResult.url,
        promptText: message.promptText,
        negativePrompt: meta.negativePrompt,
        aiTool: meta.aiTool,
        modelVersion: meta.modelVersion,
        category: meta.category,
        tags: meta.tags,
    });

    if (postResult.success) {
        console.log(`[Uploader] ✅ Created post: ${postResult.postId}`);
    }

    return postResult;
}
