#!/usr/bin/env npx tsx
/**
 * Telegram Channel Scraper for PromptGo (Enhanced)
 * 
 * Run: npx tsx scripts/telegram-scraper.ts
 * 
 * Features:
 * - Lists your joined Telegram channels
 * - Select a channel to scrape
 * - Enhanced prompt detection (AI art, photography, design)
 * - LLM-generated 2-3 word titles, descriptions, 5+ hashtags
 * - Multi-image post support (grouped images)
 * - Duplicate detection via database
 */

import * as readline from "readline";
import * as path from "path";
import { config } from "dotenv";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { Api } from "telegram";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Load environment variables from .env.local
config({ path: path.resolve(process.cwd(), ".env.local") });

// ============ Configuration ============

const CONFIG = {
    apiId: parseInt(process.env.TELEGRAM_API_ID || "0", 10),
    apiHash: process.env.TELEGRAM_API_HASH || "",
    session: process.env.TELEGRAM_SESSION || "",
    geminiKey: process.env.GEMINI_API_KEY || "",
    targetUserId: process.env.TELEGRAM_BOT_TARGET_USER_ID || "",
    apiUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    messageLimit: 100,
    uploadDelay: 10000, // 10s between uploads
};

// ============ Types ============

interface ImageData {
    buffer: Buffer;
    width?: number;
    height?: number;
}

interface ScrapedPost {
    messageId: number;
    groupId?: string;
    channelId: string;
    prompt: string;
    images: ImageData[];
    date: Date;
}

interface Metadata {
    title: string;
    description: string;
    tags: string[];
    aiTool: string;
    category: string;
}

interface ChannelInfo {
    id: string;
    title: string;
    entity: Api.Channel;
}

// ============ State ============

let stats = {
    total: 0,
    valid: 0,
    uploaded: 0,
    skipped: 0,
    failed: 0,
    images: 0,
};

// ============ Utilities ============

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

function ask(question: string): Promise<string> {
    return new Promise(resolve => rl.question(question, resolve));
}

function log(emoji: string, message: string) {
    const time = new Date().toLocaleTimeString();
    console.log(`[${time}] ${emoji} ${message}`);
}

function progress(current: number, total: number, message: string) {
    const pct = Math.round((current / total) * 100);
    const bar = "█".repeat(Math.floor(pct / 5)) + "░".repeat(20 - Math.floor(pct / 5));
    process.stdout.write(`\r[${bar}] ${pct}% (${current}/${total}) ${message}`.padEnd(80));
}

// ============ Enhanced Prompt Detection (Lenient Mode) ============

// For curated channels, most content IS prompts, so be very lenient
// Patterns only used for AI tool detection, not filtering
const AI_TOOL_PATTERNS = [
    // AI Tools & Platforms
    /\b(midjourney|mj|dalle|dall-e|stable diffusion|sd|sdxl)\b/i,
    /\b(flux|leonardo|playground|comfyui|automatic1111)\b/i,
    /\b(gemini|nano-banana|imagen|firefly|ideogram)\b/i,
    /\b(fooocus|diffusers|invoke|runway|pika)\b/i,
];

// Very lenient prompt validation - for curated channels most text IS prompts
function isValidPrompt(text: string): boolean {
    if (!text) return false;

    // Skip very short text (links, emojis only, etc)
    const cleaned = text.replace(/https?:\/\/\S+/g, "").trim();
    if (cleaned.length < 10) return false;

    // Skip if mostly numbers/special chars
    const letters = cleaned.replace(/[^a-zA-Z]/g, "");
    if (letters.length < 5) return false;

    // Accept almost any descriptive text as a potential prompt
    // This is intentionally lenient for curated channels
    return true;
}

function hasImage(message: Api.Message): boolean {
    if (!message.media) return false;
    if (message.media instanceof Api.MessageMediaPhoto) return true;
    if (message.media instanceof Api.MessageMediaDocument) {
        const doc = message.media.document;
        if (doc instanceof Api.Document) {
            return doc.mimeType?.startsWith("image/") || false;
        }
    }
    return false;
}

// ============ Gemini AI - Enhanced Metadata ============

let gemini: ReturnType<GoogleGenerativeAI["getGenerativeModel"]> | null = null;

function getGemini() {
    if (!gemini && CONFIG.geminiKey) {
        const ai = new GoogleGenerativeAI(CONFIG.geminiKey);
        gemini = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
    }
    return gemini;
}

async function generateMetadata(prompt: string): Promise<Metadata> {
    const model = getGemini();

    // Fallback if no Gemini
    if (!model) {
        const words = prompt.split(/\s+/).slice(0, 3).join(" ");
        return {
            title: words.slice(0, 30) || "AI Artwork",
            description: prompt.slice(0, 150),
            tags: ["ai-art", "digital-art", "generated", "artwork", "creative"],
            aiTool: detectAiTool(prompt),
            category: detectCategory(prompt),
        };
    }

    const systemPrompt = `You are an expert at analyzing AI art prompts. Analyze the following prompt and return a JSON object with:

1. "title": A catchy, creative title of 2-3 words ONLY. Be creative and evocative. Examples: "Neon Dreams", "Mystic Forest", "Cyber Warrior", "Ethereal Beauty"

2. "description": A compelling 1-2 sentence description (max 120 chars) that would make someone want to see this artwork. Don't just repeat the prompt.

3. "tags": An array of 5-8 lowercase, hyphenated hashtags. Include style, subject, mood, and AI tool. Examples: ["cyberpunk-art", "neon-city", "futuristic", "midjourney-v6", "digital-art"]

4. "aiTool": One of: "midjourney", "dalle", "stable-diffusion", "flux", "leonardo", "gemini", "nano-banana", "ideogram", "firefly", "imagen", "other"

5. "category": One of: "portrait", "landscape", "fantasy", "anime", "realistic", "abstract", "concept-art", "photography", "other"

Return ONLY valid JSON, no markdown or explanation.`;

    try {
        const result = await model.generateContent([systemPrompt, `Prompt: ${prompt}`]);
        let text = result.response.text().trim();

        // Clean up code blocks
        if (text.startsWith("```")) {
            text = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
        }

        const parsed = JSON.parse(text);

        // Validate and normalize
        return {
            title: String(parsed.title || "").slice(0, 40) || "AI Artwork",
            description: String(parsed.description || "").slice(0, 150) || prompt.slice(0, 120),
            tags: normalizeHashtags(parsed.tags, prompt),
            aiTool: parsed.aiTool || detectAiTool(prompt),
            category: parsed.category || detectCategory(prompt),
        };
    } catch (error) {
        // Fallback on error
        return {
            title: prompt.split(/[,\n]/)[0].slice(0, 30) || "AI Artwork",
            description: prompt.slice(0, 120),
            tags: ["ai-art", "digital-art", "generated", "artwork", "creative"],
            aiTool: detectAiTool(prompt),
            category: detectCategory(prompt),
        };
    }
}

// Ensure we always have at least 5 valid hashtags
function normalizeHashtags(tags: unknown, prompt: string): string[] {
    const defaultTags = ["ai-art", "digital-art", "generated", "creative", "artwork"];

    if (!Array.isArray(tags)) return defaultTags;

    // Clean and validate tags
    const cleaned = tags
        .filter(t => typeof t === "string")
        .map(t => t.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-"))
        .filter(t => t.length > 1 && t.length < 30);

    // Ensure at least 5 tags
    while (cleaned.length < 5) {
        const missing = defaultTags.find(d => !cleaned.includes(d));
        if (missing) cleaned.push(missing);
        else break;
    }

    return cleaned.slice(0, 10);
}

function detectAiTool(text: string): string {
    const lower = text.toLowerCase();
    if (/midjourney|mj|--v\s*\d/i.test(lower)) return "midjourney";
    if (/dall-?e|dalle/i.test(lower)) return "dalle";
    if (/stable diffusion|sd|sdxl|comfyui|automatic1111/i.test(lower)) return "stable-diffusion";
    if (/flux/i.test(lower)) return "flux";
    if (/leonardo/i.test(lower)) return "leonardo";
    if (/gemini|google/i.test(lower)) return "gemini";
    if (/nano-?banana/i.test(lower)) return "nano-banana";
    if (/ideogram/i.test(lower)) return "ideogram";
    if (/firefly|adobe/i.test(lower)) return "firefly";
    if (/imagen/i.test(lower)) return "imagen";
    return "other";
}

function detectCategory(text: string): string {
    const lower = text.toLowerCase();
    if (/portrait|face|woman|man|person|character/i.test(lower)) return "portrait";
    if (/landscape|nature|forest|mountain|ocean|sky/i.test(lower)) return "landscape";
    if (/fantasy|dragon|magic|elf|wizard|mythical/i.test(lower)) return "fantasy";
    if (/anime|manga|cel shaded/i.test(lower)) return "anime";
    if (/photorealistic|photo|realistic|photograph/i.test(lower)) return "realistic";
    if (/abstract|surreal|geometric/i.test(lower)) return "abstract";
    if (/concept art|game art|sci-fi|cyberpunk/i.test(lower)) return "concept-art";
    return "other";
}

// ============ Duplicate Detection ============

async function isDuplicate(channelId: string, messageId: number): Promise<boolean> {
    try {
        const res = await fetch(
            `${CONFIG.apiUrl}/api/posts/check-duplicate?channelId=${channelId}&messageId=${messageId}`
        );
        if (res.ok) {
            const data = await res.json();
            return data.exists === true;
        }
        return false;
    } catch {
        return false;
    }
}

// ============ Upload ============

async function uploadImage(buffer: Buffer): Promise<string | null> {
    try {
        const formData = new FormData();
        const uint8 = new Uint8Array(buffer);
        const blob = new Blob([uint8], { type: "image/jpeg" });
        formData.append("file", blob, "scraped-image.jpg");
        formData.append("preset", "postImage");

        const res = await fetch(`${CONFIG.apiUrl}/api/bot/upload`, {
            method: "POST",
            body: formData,
        });

        if (!res.ok) return null;

        const data = await res.json();
        return data.data?.url || null;
    } catch {
        return null;
    }
}

async function uploadPost(post: ScrapedPost): Promise<boolean> {
    try {
        // Generate enhanced metadata
        const metadata = await generateMetadata(post.prompt);

        // Upload all images
        const imageUrls: string[] = [];
        for (const img of post.images) {
            const url = await uploadImage(img.buffer);
            if (url) {
                imageUrls.push(url);
                stats.images++;
            }
        }

        if (imageUrls.length === 0) {
            throw new Error("No images uploaded");
        }

        // First image is cover, rest are additional
        const coverUrl = imageUrls[0];
        const additionalImages = imageUrls.slice(1).map((url, idx) => ({
            image_url: url,
            display_order: idx + 1,
        }));

        // Create post with all images
        const postRes = await fetch(`${CONFIG.apiUrl}/api/bot/posts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: metadata.title,
                description: metadata.description,
                image_url: coverUrl,
                prompt_text: post.prompt,
                ai_tool: metadata.aiTool,
                category: metadata.category,
                tags: metadata.tags,
                source_channel_id: post.channelId,
                source_message_id: post.messageId,
                additional_images: additionalImages,
            }),
        });

        if (!postRes.ok) {
            const error = await postRes.text();
            throw new Error(`Post failed: ${error}`);
        }

        return true;
    } catch (error) {
        log("❌", `Upload error: ${error}`);
        return false;
    }
}

// ============ Smart Message Pairing ============
// Handles pattern: image → prompt text → image → prompt text

interface MessageGroup {
    groupId: string;
    messages: Api.Message[];
}

interface ImagePromptPair {
    messageId: number;
    channelId: string;
    prompt: string;
    images: { buffer: Buffer }[];
    date: Date;
}

// First pass: group by Telegram's groupedId (media albums)
function groupByTelegramGroups(messages: Api.Message[]): MessageGroup[] {
    const groups: Map<string, Api.Message[]> = new Map();
    const standalone: Api.Message[] = [];

    for (const msg of messages) {
        if (msg.groupedId) {
            const gid = msg.groupedId.toString();
            if (!groups.has(gid)) {
                groups.set(gid, []);
            }
            groups.get(gid)!.push(msg);
        } else {
            standalone.push(msg);
        }
    }

    const result: MessageGroup[] = [];

    for (const [groupId, msgs] of groups) {
        result.push({ groupId, messages: msgs });
    }

    for (const msg of standalone) {
        result.push({ groupId: msg.id.toString(), messages: [msg] });
    }

    return result;
}

// Second pass: pair each image with the closest text prompt
// For curated channels: image typically followed by or preceded by its prompt
async function pairImagesWithPrompts(
    messages: Api.Message[],
    client: TelegramClient,
    channelId: string
): Promise<ImagePromptPair[]> {
    const pairs: ImagePromptPair[] = [];

    // Sort by date/id (chronological order)
    const sorted = [...messages].sort((a, b) => a.id - b.id);

    // Track which messages have been used
    const usedTexts = new Set<number>();

    for (let i = 0; i < sorted.length; i++) {
        const msg = sorted[i];

        // Skip if not an image
        if (!hasImage(msg)) continue;

        // Download the image
        let imageBuffer: Buffer | null = null;
        try {
            imageBuffer = await client.downloadMedia(msg, {}) as Buffer;
        } catch {
            continue; // Skip failed downloads
        }

        if (!imageBuffer) continue;

        // Look for prompt: first check the image message itself (caption)
        let promptText = "";

        if (msg.message && isValidPrompt(msg.message)) {
            promptText = msg.message;
        }

        // If no caption, look at adjacent messages
        if (!promptText) {
            // Check next message (image → prompt pattern)
            if (i + 1 < sorted.length && !usedTexts.has(sorted[i + 1].id)) {
                const next = sorted[i + 1];
                if (!hasImage(next) && next.message && isValidPrompt(next.message)) {
                    promptText = next.message;
                    usedTexts.add(next.id);
                }
            }
        }

        if (!promptText) {
            // Check previous message (prompt → image pattern)
            if (i - 1 >= 0 && !usedTexts.has(sorted[i - 1].id)) {
                const prev = sorted[i - 1];
                if (!hasImage(prev) && prev.message && isValidPrompt(prev.message)) {
                    promptText = prev.message;
                    usedTexts.add(prev.id);
                }
            }
        }

        // If still no prompt, be very lenient - just use whatever text is nearby
        if (!promptText) {
            for (let j = Math.max(0, i - 2); j <= Math.min(sorted.length - 1, i + 2); j++) {
                if (j === i || usedTexts.has(sorted[j].id)) continue;
                const nearby = sorted[j];
                if (nearby.message && nearby.message.length > 15 && !hasImage(nearby)) {
                    promptText = nearby.message;
                    usedTexts.add(nearby.id);
                    break;
                }
            }
        }

        // If we found a prompt, create a pair
        if (promptText) {
            pairs.push({
                messageId: msg.id,
                channelId,
                prompt: promptText,
                images: [{ buffer: imageBuffer }],
                date: new Date(msg.date * 1000),
            });
        }
    }

    return pairs;
}

// ============ Main ============

async function main() {
    console.log("\n🔍 PromptGo Telegram Channel Scraper (Enhanced)\n");
    console.log("━".repeat(50));

    // Validate config
    if (!CONFIG.apiId || !CONFIG.apiHash) {
        console.error("❌ Missing TELEGRAM_API_ID and/or TELEGRAM_API_HASH");
        console.log("   Get them from: https://my.telegram.org/apps\n");
        process.exit(1);
    }

    if (!CONFIG.targetUserId) {
        console.error("❌ TELEGRAM_BOT_TARGET_USER_ID not set");
        process.exit(1);
    }

    // Create client
    const session = new StringSession(CONFIG.session);
    const client = new TelegramClient(session, CONFIG.apiId, CONFIG.apiHash, {
        connectionRetries: 5,
    });

    // Authenticate
    log("📱", "Connecting to Telegram...\n");

    await client.start({
        phoneNumber: async () => await ask("📞 Phone number: "),
        password: async () => await ask("🔐 2FA password (or press Enter): "),
        phoneCode: async () => await ask("📨 Verification code: "),
        onError: err => console.error("Auth error:", err),
    });

    // Save session if new
    const savedSession = client.session.save() as unknown as string;
    if (savedSession && savedSession !== CONFIG.session) {
        console.log("\n" + "━".repeat(50));
        console.log("💾 Save this to .env.local:\n");
        console.log(`TELEGRAM_SESSION=${savedSession}`);
        console.log("━".repeat(50) + "\n");
    }

    log("✅", "Authenticated!\n");

    // Get channels
    log("📺", "Loading your channels...\n");
    const dialogs = await client.getDialogs({});
    const channels: ChannelInfo[] = [];

    for (const dialog of dialogs) {
        if (dialog.isChannel && dialog.entity instanceof Api.Channel) {
            channels.push({
                id: dialog.entity.id.toString(),
                title: dialog.title || "Unknown",
                entity: dialog.entity,
            });
        }
    }

    if (channels.length === 0) {
        console.log("❌ No channels found. Join some Telegram channels first.\n");
        await client.disconnect();
        rl.close();
        process.exit(0);
    }

    // Display channel menu
    console.log("━".repeat(50));
    console.log("📋 Your Channels:\n");
    channels.forEach((ch, i) => {
        console.log(`   ${(i + 1).toString().padStart(2)}. ${ch.title}`);
    });
    console.log("\n" + "━".repeat(50));

    // Get selection
    const choiceStr = await ask("\n🎯 Select channel number: ");
    const choice = parseInt(choiceStr, 10) - 1;

    if (isNaN(choice) || choice < 0 || choice >= channels.length) {
        console.log("❌ Invalid selection\n");
        await client.disconnect();
        rl.close();
        process.exit(1);
    }

    const selectedChannel = channels[choice];
    console.log(`\n✅ Selected: ${selectedChannel.title}\n`);

    // Fetch messages
    log("📥", `Fetching last ${CONFIG.messageLimit} messages...`);

    const messages = await client.getMessages(selectedChannel.entity, {
        limit: CONFIG.messageLimit,
    });

    stats.total = messages.length;
    log("📊", `Found ${messages.length} messages\n`);

    // Smart pairing: match each image with its nearest prompt text
    console.log("🔍 Pairing images with prompts (smart extraction)...\n");

    const validPosts = await pairImagesWithPrompts(
        messages,
        client,
        selectedChannel.id
    );

    stats.valid = validPosts.length;
    const totalImages = validPosts.reduce((sum, p) => sum + p.images.length, 0);
    log("✨", `Found ${validPosts.length} valid posts with ${totalImages} images\n`);

    if (validPosts.length === 0) {
        console.log("No valid posts found. Try a different channel.\n");
        await client.disconnect();
        rl.close();
        process.exit(0);
    }

    // Show sample
    console.log("━".repeat(50));
    console.log("📝 Sample posts:\n");
    for (const post of validPosts.slice(0, 3)) {
        const preview = post.prompt.slice(0, 60).replace(/\n/g, " ");
        console.log(`   • [${post.images.length} img] "${preview}..."`);
    }
    if (validPosts.length > 3) {
        console.log(`   ... and ${validPosts.length - 3} more`);
    }
    console.log("\n" + "━".repeat(50));

    // Confirm before uploading
    const confirm = await ask(`\n📤 Upload ${validPosts.length} posts (${totalImages} images)? (y/n): `);
    if (confirm.toLowerCase() !== "y") {
        console.log("\n❌ Cancelled\n");
        await client.disconnect();
        rl.close();
        process.exit(0);
    }

    console.log("\n" + "━".repeat(50));
    console.log("🚀 Starting upload with AI metadata generation...\n");

    // Process each post
    for (let i = 0; i < validPosts.length; i++) {
        const post = validPosts[i];

        progress(i + 1, validPosts.length, `"${post.prompt.slice(0, 25)}..." (${post.images.length} imgs)`);

        // Check for duplicate
        const duplicate = await isDuplicate(post.channelId, post.messageId);
        if (duplicate) {
            stats.skipped++;
            continue;
        }

        // Upload
        const success = await uploadPost(post);
        if (success) {
            stats.uploaded++;
        } else {
            stats.failed++;
        }

        // Rate limit delay (except for last one)
        if (i < validPosts.length - 1) {
            await new Promise(r => setTimeout(r, CONFIG.uploadDelay));
        }
    }

    // Final stats
    console.log("\n\n" + "━".repeat(50));
    console.log("\n📊 Scraping Complete!\n");
    console.log(`   📥 Total messages:  ${stats.total}`);
    console.log(`   ✨ Valid posts:     ${stats.valid}`);
    console.log(`   🖼️  Images uploaded: ${stats.images}`);
    console.log(`   ✅ Posts created:   ${stats.uploaded}`);
    console.log(`   ⏭️  Skipped (dupe):  ${stats.skipped}`);
    console.log(`   ❌ Failed:          ${stats.failed}`);
    console.log("\n" + "━".repeat(50) + "\n");

    await client.disconnect();
    rl.close();
    process.exit(0);
}

main().catch(err => {
    console.error("\nFatal error:", err);
    process.exit(1);
});
