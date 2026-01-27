/**
 * AI Metadata Generator for PromptGo
 * Refactored with better error handling and fallback logic
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { getConfig, hasGeminiConfig } from "./config";
import type { GeneratedMetadata } from "./types";

// Supported AI tools
const AI_TOOLS = [
    "midjourney", "dalle", "stable-diffusion", "leonardo",
    "chatgpt", "claude", "firefly", "runway", "pika",
    "flux", "ideogram", "other"
] as const;

// Supported categories
const CATEGORIES = [
    "art", "portrait", "landscape", "fantasy", "scifi",
    "anime", "realistic", "abstract", "concept-art", "character",
    "architecture", "nature", "product", "fashion", "food", "other"
] as const;

type AiTool = typeof AI_TOOLS[number];
type Category = typeof CATEGORIES[number];

// AI tool detection patterns
const TOOL_PATTERNS: Record<string, RegExp> = {
    "midjourney": /\b(midjourney|mj|--v\s*\d|--ar\s*\d:\d|--style)/i,
    "dalle": /\b(dall-?e|dalle-?\d)/i,
    "stable-diffusion": /\b(stable\s*diffusion|sd\s*xl|sdxl|sd\s*\d|automatic1111|comfyui)/i,
    "flux": /\b(flux|flux\.?\d)/i,
    "leonardo": /\b(leonardo\s*ai|leonardo)/i,
    "firefly": /\b(adobe\s*firefly|firefly)/i,
};

let geminiModel: ReturnType<GoogleGenerativeAI["getGenerativeModel"]> | null = null;

/**
 * Get Gemini model instance
 */
function getGemini() {
    if (geminiModel) return geminiModel;

    if (!hasGeminiConfig()) {
        return null;
    }

    const config = getConfig();
    const genAI = new GoogleGenerativeAI(config.geminiApiKey);
    geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    return geminiModel;
}

/**
 * Detect AI tool from prompt text
 */
function detectAiTool(text: string): AiTool {
    for (const [tool, pattern] of Object.entries(TOOL_PATTERNS)) {
        if (pattern.test(text)) {
            return tool as AiTool;
        }
    }
    return "other";
}

/**
 * Extract tags from prompt text
 */
function extractTags(text: string): string[] {
    const stopWords = new Set([
        "a", "an", "the", "in", "on", "at", "of", "for", "with", "and", "or",
        "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
        "--ar", "--v", "--style", "--s", "--c", "--q", "--seed", "--no"
    ]);

    const words = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, " ")
        .split(/\s+/)
        .filter(w =>
            w.length > 2 &&
            !stopWords.has(w) &&
            !/^[\d-]+$/.test(w) &&
            !w.startsWith("--")
        );

    // Get unique tags
    const uniqueTags = [...new Set(words)];
    return uniqueTags.slice(0, 10);
}

/**
 * Generate title from prompt
 */
function generateTitle(text: string): string {
    // Take first meaningful part of prompt
    const firstLine = text.split("\n")[0];
    const words = firstLine.split(/\s+/).slice(0, 8);
    let title = words.join(" ");

    // Capitalize first letter
    title = title.charAt(0).toUpperCase() + title.slice(1);

    // Truncate if needed
    if (title.length > 60) {
        title = title.slice(0, 57) + "...";
    }

    return title || "AI Generated Artwork";
}

/**
 * Generate fallback metadata without AI
 */
function generateFallbackMetadata(promptText: string): GeneratedMetadata {
    return {
        title: generateTitle(promptText),
        description: promptText.slice(0, 150),
        tags: extractTags(promptText),
        aiTool: detectAiTool(promptText),
        modelVersion: "",
        category: "art",
    };
}

/**
 * Parse Gemini response safely
 */
function parseGeminiResponse(response: string): Partial<GeneratedMetadata> | null {
    try {
        // Clean markdown code blocks
        let json = response.trim();
        if (json.startsWith("```")) {
            json = json.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
        }
        return JSON.parse(json);
    } catch {
        console.warn("[AI Generator] Failed to parse Gemini response");
        return null;
    }
}

/**
 * Validate and normalize AI tool
 */
function normalizeAiTool(tool: unknown): AiTool {
    if (typeof tool !== "string") return "other";
    const normalized = tool.toLowerCase().replace(/\s+/g, "-");
    return AI_TOOLS.includes(normalized as AiTool) ? normalized as AiTool : "other";
}

/**
 * Validate and normalize category
 */
function normalizeCategory(category: unknown): Category {
    if (typeof category !== "string") return "art";
    const normalized = category.toLowerCase().replace(/\s+/g, "-");
    return CATEGORIES.includes(normalized as Category) ? normalized as Category : "art";
}

/**
 * Generate metadata using Gemini AI
 */
export async function generateMetadata(promptText: string): Promise<GeneratedMetadata> {
    const model = getGemini();

    if (!model) {
        console.log("[AI Generator] No Gemini API key, using fallback");
        return generateFallbackMetadata(promptText);
    }

    const systemPrompt = `Analyze this AI image generation prompt and return metadata as JSON:
- title: Creative title (max 60 chars)
- description: Brief description (max 150 chars)  
- tags: Array of 5-10 relevant tags (lowercase, hyphenated)
- aiTool: One of: ${AI_TOOLS.join(", ")}
- modelVersion: Version if mentioned, or empty string
- category: One of: ${CATEGORIES.join(", ")}
- negativePrompt: Extract if present, or null

Return ONLY valid JSON, no markdown.`;

    try {
        const result = await model.generateContent([systemPrompt, promptText]);
        const responseText = result.response.text();
        const parsed = parseGeminiResponse(responseText);

        if (!parsed) {
            return generateFallbackMetadata(promptText);
        }

        // Validate and normalize
        return {
            title: typeof parsed.title === "string"
                ? parsed.title.slice(0, 60)
                : generateTitle(promptText),
            description: typeof parsed.description === "string"
                ? parsed.description.slice(0, 150)
                : promptText.slice(0, 150),
            tags: Array.isArray(parsed.tags)
                ? parsed.tags.slice(0, 10).map(t => String(t).toLowerCase().replace(/\s+/g, "-"))
                : extractTags(promptText),
            aiTool: normalizeAiTool(parsed.aiTool),
            modelVersion: typeof parsed.modelVersion === "string" ? parsed.modelVersion : "",
            category: normalizeCategory(parsed.category),
            negativePrompt: typeof parsed.negativePrompt === "string" ? parsed.negativePrompt : undefined,
        };
    } catch (error) {
        console.error("[AI Generator] Gemini error:", error);
        return generateFallbackMetadata(promptText);
    }
}
