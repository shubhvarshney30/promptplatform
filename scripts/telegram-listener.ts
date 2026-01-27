#!/usr/bin/env npx tsx
/**
 * Telegram Listener Background Script for PromptGo
 * 
 * Run: npx tsx scripts/telegram-listener.ts
 * 
 * This script:
 * 1. Authenticates with Telegram (interactive)
 * 2. Monitors all joined channels for prompts + images
 * 3. Generates metadata using Gemini AI
 * 4. Uploads to PromptGo via API
 */

import * as readline from "readline";
import * as path from "path";
import { config } from "dotenv";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { NewMessage, NewMessageEvent } from "telegram/events";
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
    uploadDelay: 5000, // 5 seconds between uploads
};

// ============ Types ============

interface QueuedPost {
    prompt: string;
    imageBuffer: Buffer;
    channelTitle: string;
    timestamp: Date;
}

interface Metadata {
    title: string;
    description: string;
    tags: string[];
    aiTool: string;
    category: string;
}

// ============ State ============

const queue: QueuedPost[] = [];
let isProcessing = false;
let stats = { processed: 0, failed: 0 };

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

// ============ Gemini AI ============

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

    if (!model) {
        return {
            title: prompt.slice(0, 50),
            description: prompt.slice(0, 150),
            tags: ["ai-art", "generated"],
            aiTool: "other",
            category: "art",
        };
    }

    const systemPrompt = `Analyze this AI prompt. Return JSON with:
- title (max 60 chars)
- description (max 150 chars)
- tags (array of 5-10 lowercase hyphenated)
- aiTool (midjourney/dalle/stable-diffusion/flux/other)
- category (art/portrait/landscape/fantasy/anime/realistic/other)
Return ONLY JSON.`;

    try {
        const result = await model.generateContent([systemPrompt, prompt]);
        let text = result.response.text().trim();

        if (text.startsWith("```")) {
            text = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
        }

        const parsed = JSON.parse(text);
        return {
            title: String(parsed.title || "").slice(0, 60) || prompt.slice(0, 50),
            description: String(parsed.description || "").slice(0, 150) || prompt.slice(0, 150),
            tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 10) : ["ai-art"],
            aiTool: parsed.aiTool || "other",
            category: parsed.category || "art",
        };
    } catch (error) {
        log("⚠️", `Gemini error: ${error}`);
        return {
            title: prompt.slice(0, 50),
            description: prompt.slice(0, 150),
            tags: ["ai-art"],
            aiTool: "other",
            category: "art",
        };
    }
}

// ============ Upload ============

async function uploadPost(post: QueuedPost): Promise<boolean> {
    log("📤", `Uploading: "${post.prompt.slice(0, 40)}..."`);

    try {
        // Generate metadata
        const metadata = await generateMetadata(post.prompt);
        log("🏷️", `Title: ${metadata.title}`);

        // Upload image
        const formData = new FormData();
        const uint8 = new Uint8Array(post.imageBuffer);
        const blob = new Blob([uint8], { type: "image/jpeg" });
        formData.append("file", blob, "telegram-image.jpg");
        formData.append("preset", "postImage");

        const uploadRes = await fetch(`${CONFIG.apiUrl}/api/upload`, {
            method: "POST",
            body: formData,
        });

        if (!uploadRes.ok) {
            throw new Error(`Upload failed: ${uploadRes.status}`);
        }

        const uploadData = await uploadRes.json();
        const imageUrl = uploadData.data?.url;

        if (!imageUrl) {
            throw new Error("No image URL returned");
        }

        log("🖼️", `Image: ${imageUrl}`);

        // Create post
        const postRes = await fetch(`${CONFIG.apiUrl}/api/posts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: metadata.title,
                description: metadata.description,
                image_url: imageUrl,
                prompt_text: post.prompt,
                ai_tool: metadata.aiTool,
                category: metadata.category,
                tags: metadata.tags,
            }),
        });

        if (!postRes.ok) {
            const error = await postRes.text();
            throw new Error(`Post failed: ${error}`);
        }

        const postData = await postRes.json();
        log("✅", `Created: ${postData.data?.id || "success"}`);
        stats.processed++;
        return true;
    } catch (error) {
        log("❌", `Failed: ${error}`);
        stats.failed++;
        return false;
    }
}

async function processQueue() {
    if (isProcessing || queue.length === 0) return;

    isProcessing = true;

    while (queue.length > 0) {
        const post = queue.shift()!;
        await uploadPost(post);

        if (queue.length > 0) {
            log("⏳", `Waiting ${CONFIG.uploadDelay / 1000}s...`);
            await new Promise(r => setTimeout(r, CONFIG.uploadDelay));
        }
    }

    isProcessing = false;
}

// ============ Message Detection ============

const PROMPT_PATTERNS = [
    /\b(masterpiece|detailed|8k|4k|high quality)\b/i,
    /\b(midjourney|dalle|stable diffusion|flux)\b/i,
    /\b(--ar|--v|--style|--seed)\b/i,
    /\b(digital art|concept art|illustration)\b/i,
    /\b(photorealistic|hyperrealistic)\b/i,
];

function isPromptMessage(message: Api.Message): boolean {
    if (!message.media) return false;
    if (!(message.media instanceof Api.MessageMediaPhoto)) return false;

    const text = message.message || "";
    if (text.length < 20) return false;

    return PROMPT_PATTERNS.some(p => p.test(text));
}

// ============ Main ============

async function main() {
    console.log("\n🤖 PromptGo Telegram Listener\n");
    console.log("━".repeat(50));

    // Validate config
    if (!CONFIG.apiId || !CONFIG.apiHash) {
        console.error("❌ Missing TELEGRAM_API_ID and/or TELEGRAM_API_HASH");
        console.log("   Get them from: https://my.telegram.org/apps\n");
        process.exit(1);
    }

    if (!CONFIG.targetUserId) {
        console.warn("⚠️  TELEGRAM_BOT_TARGET_USER_ID not set");
        console.log("   Posts may fail without a target user\n");
    }

    if (!CONFIG.geminiKey) {
        console.warn("⚠️  GEMINI_API_KEY not set - using basic metadata\n");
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

    // Save session
    const savedSession = client.session.save() as unknown as string;
    if (savedSession && savedSession !== CONFIG.session) {
        console.log("\n" + "━".repeat(50));
        console.log("💾 Save this to .env.local:\n");
        console.log(`TELEGRAM_SESSION=${savedSession}`);
        console.log("━".repeat(50) + "\n");
    }

    log("✅", "Authenticated!\n");

    // List channels
    const dialogs = await client.getDialogs({});
    const channels = dialogs.filter(d => d.isChannel);

    console.log(`📺 Monitoring ${channels.length} channels:\n`);
    channels.slice(0, 10).forEach(c => console.log(`   • ${c.title}`));
    if (channels.length > 10) {
        console.log(`   ... and ${channels.length - 10} more`);
    }
    console.log();

    // Event handler
    client.addEventHandler(async (event: NewMessageEvent) => {
        const message = event.message;

        if (!(message.peerId instanceof Api.PeerChannel)) return;
        if (!isPromptMessage(message)) return;

        try {
            const entity = await client.getEntity(message.peerId.channelId);
            const title = entity instanceof Api.Channel ? entity.title : "Unknown";

            log("📥", `New from "${title}"`);
            log("📝", `"${(message.message || "").slice(0, 50)}..."`);

            const buffer = await client.downloadMedia(message, {}) as Buffer;

            if (buffer) {
                queue.push({
                    prompt: message.message || "",
                    imageBuffer: buffer,
                    channelTitle: title,
                    timestamp: new Date(),
                });

                log("📋", `Queue: ${queue.length} pending`);
                processQueue();
            }
        } catch (error) {
            log("❌", `Handler error: ${error}`);
        }
    }, new NewMessage({}));

    // Status display
    console.log("━".repeat(50));
    console.log("🎧 Listening for prompts... (Ctrl+C to stop)\n");

    // Keep alive
    process.on("SIGINT", async () => {
        console.log("\n\n📊 Session Stats:");
        console.log(`   Processed: ${stats.processed}`);
        console.log(`   Failed: ${stats.failed}`);
        console.log("\n👋 Disconnecting...\n");

        await client.disconnect();
        rl.close();
        process.exit(0);
    });
}

main().catch(err => {
    console.error("Fatal error:", err);
    process.exit(1);
});
