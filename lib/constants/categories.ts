/**
 * Post categories
 */
export const CATEGORIES = [
    { id: "ai-art", label: "AI Art & Illustration", icon: "🎨" },
    { id: "photography", label: "Photography & Realism", icon: "📷" },
    { id: "character", label: "Character Design", icon: "👤" },
    { id: "product", label: "Product Design", icon: "📦" },
    { id: "marketing", label: "Marketing & Copywriting", icon: "📝" },
    { id: "code", label: "Code Generation", icon: "💻" },
    { id: "music", label: "Music & Audio", icon: "🎵" },
    { id: "video", label: "Video & Animation", icon: "🎬" },
    { id: "3d", label: "3D & Architecture", icon: "🏛️" },
    { id: "other", label: "Other", icon: "✨" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

/**
 * Get category by ID
 */
export function getCategoryById(id: string) {
    return CATEGORIES.find((cat) => cat.id === id);
}
