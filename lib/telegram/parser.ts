/**
 * Telegram Message Parser for PromptGo
 * Refactored with better prompt detection and error handling
 */

import { Api } from "telegram";
import { NewMessageEvent } from "telegram/events";
import { getClient } from "./client";
import type { ParsedMessage } from "./types";

// Prompt detection patterns - more comprehensive
const PROMPT_PATTERNS = [
    // Quality indicators
    /\b(masterpiece|best quality|high quality|ultra detailed|8k|4k|hdr)\b/i,
    // AI tools
    /\b(midjourney|mj|dall-?e|stable diffusion|sd|sdxl|flux|leonardo|firefly)\b/i,
    // Parameters
    /\b(--ar|--v|--style|--s|--c|--chaos|--q|--quality|--seed)\b/i,
    // Art styles
    /\b(portrait|landscape|anime|manga|digital art|oil painting|watercolor)\b/i,
    // Realism
    /\b(photorealistic|hyperrealistic|realistic|concept art|illustration)\b/i,
    // Technical
    /\b(cinematic|lighting|shadows|depth of field|bokeh|ray tracing)\b/i,
    // Render
    /\b(render|3d|cgi|octane|unreal engine|blender)\b/i,
    // Prompt label
    /\bprompt[:\s]/i,
    // Negative prompt indicator
    /\bnegative[:\s]/i,
];

// Minimum text length for valid prompt
const MIN_PROMPT_LENGTH = 15;

/**
 * Check if message contains an image
 */
function hasImage(message: Api.Message): boolean {
    if (!message.media) return false;

    if (message.media instanceof Api.MessageMediaPhoto) {
        return true;
    }

    if (message.media instanceof Api.MessageMediaDocument) {
        const doc = message.media.document;
        if (doc instanceof Api.Document) {
            const mimeType = doc.mimeType || "";
            return mimeType.startsWith("image/");
        }
    }

    return false;
}

/**
 * Check if text looks like an AI prompt
 */
function isPromptText(text: string): boolean {
    if (!text || text.length < MIN_PROMPT_LENGTH) return false;
    return PROMPT_PATTERNS.some(pattern => pattern.test(text));
}

/**
 * Download media from message with retry
 */
async function downloadMedia(message: Api.Message, retries = 2): Promise<Buffer | null> {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const client = await getClient();
            const buffer = await client.downloadMedia(message, {}) as Buffer;
            if (buffer && buffer.length > 0) {
                return buffer;
            }
        } catch (error) {
            if (attempt === retries) {
                console.error("[Parser] Failed to download media after retries:", error);
                return null;
            }
            // Wait before retry
            await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        }
    }
    return null;
}

/**
 * Get channel info from message
 */
async function getChannelInfo(message: Api.Message): Promise<{ id: string; title: string }> {
    const defaultInfo = { id: "unknown", title: "Unknown Channel" };

    if (!(message.peerId instanceof Api.PeerChannel)) {
        return defaultInfo;
    }

    try {
        const client = await getClient();
        const entity = await client.getEntity(message.peerId.channelId);

        if (entity instanceof Api.Channel) {
            return {
                id: entity.id.toString(),
                title: entity.title || defaultInfo.title,
            };
        }
    } catch (error) {
        console.error("[Parser] Failed to get channel info:", error);
    }

    return defaultInfo;
}

/**
 * Extract and clean prompt text
 */
function cleanPromptText(text: string): string {
    // Remove common channel watermarks/signatures
    let cleaned = text
        .replace(/(@\w+)/g, "") // Remove @mentions
        .replace(/(https?:\/\/[^\s]+)/g, "") // Remove URLs
        .replace(/\n{3,}/g, "\n\n") // Normalize newlines
        .trim();

    return cleaned;
}

/**
 * Extract negative prompt from text
 */
export function extractNegativePrompt(text: string): {
    prompt: string;
    negativePrompt?: string;
} {
    const patterns = [
        /negative\s*prompt[:\s]*([\s\S]+?)(?=\n\n|$)/i,
        /negative[:\s]+([\s\S]+?)(?=\n\n|$)/i,
        /--no\s+(.+?)(?=--|$)/i,
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            return {
                prompt: text.replace(match[0], "").trim(),
                negativePrompt: match[1].trim(),
            };
        }
    }

    return { prompt: text };
}

/**
 * Parse a new message event and extract relevant data
 * Returns null if message doesn't contain a valid prompt + image
 */
export async function parseMessage(event: NewMessageEvent): Promise<ParsedMessage | null> {
    const message = event.message;

    // Only process channel messages
    if (!(message.peerId instanceof Api.PeerChannel)) {
        return null;
    }

    // Must have image
    if (!hasImage(message)) {
        return null;
    }

    // Must have text that looks like a prompt
    const rawText = message.message || "";
    if (!isPromptText(rawText)) {
        return null;
    }

    // Clean and validate prompt
    const promptText = cleanPromptText(rawText);
    if (promptText.length < MIN_PROMPT_LENGTH) {
        return null;
    }

    // Download image
    const imageBuffer = await downloadMedia(message);
    if (!imageBuffer) {
        console.log("[Parser] Skipped: Could not download image");
        return null;
    }

    // Get channel info
    const channelInfo = await getChannelInfo(message);

    console.log(`[Parser] Valid prompt from "${channelInfo.title}" (${promptText.slice(0, 50)}...)`);

    return {
        messageId: message.id,
        channelId: channelInfo.id,
        channelTitle: channelInfo.title,
        promptText,
        imageBuffer,
        timestamp: new Date(message.date * 1000),
        rawMessage: message,
    };
}
