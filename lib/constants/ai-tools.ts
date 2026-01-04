/**
 * Supported AI tools
 */
export const AI_TOOLS = [
    { id: "chatgpt", label: "ChatGPT", icon: "💬", type: "text" },
    { id: "midjourney", label: "Midjourney", icon: "🎨", type: "image" },
    { id: "dalle", label: "DALL-E", icon: "🖼️", type: "image" },
    { id: "stable-diffusion", label: "Stable Diffusion", icon: "🌊", type: "image" },
    { id: "claude", label: "Claude", icon: "🤖", type: "text" },
    { id: "leonardo", label: "Leonardo AI", icon: "🦁", type: "image" },
    { id: "runway", label: "Runway", icon: "🎬", type: "video" },
    { id: "elevenlabs", label: "ElevenLabs", icon: "🎙️", type: "audio" },
    { id: "firefly", label: "Adobe Firefly", icon: "🔥", type: "image" },
    { id: "copilot", label: "GitHub Copilot", icon: "🧑‍💻", type: "code" },
    { id: "other", label: "Other", icon: "✨", type: "other" },
] as const;

export type AIToolId = (typeof AI_TOOLS)[number]["id"];
export type AIToolType = (typeof AI_TOOLS)[number]["type"];

/**
 * Get AI tool by ID
 */
export function getAIToolById(id: string) {
    return AI_TOOLS.find((tool) => tool.id === id);
}

/**
 * Get AI tools by type
 */
export function getAIToolsByType(type: AIToolType) {
    return AI_TOOLS.filter((tool) => tool.type === type);
}
