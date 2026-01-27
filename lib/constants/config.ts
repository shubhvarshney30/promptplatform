/**
 * Application configuration constants
 */
export const CONFIG = {
    // App info
    APP_NAME: "PromptsAi",
    APP_DESCRIPTION: "Discover and share amazing AI prompts",
    APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

    // Pagination
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,

    // Limits
    MAX_PROMPT_LENGTH: 5000,
    MAX_TITLE_LENGTH: 200,
    MAX_BIO_LENGTH: 200,
    MAX_TAGS: 10,
    MAX_IMAGE_SIZE_MB: 10,

    // AI Enhancement
    AI_REQUESTS_PER_DAY: 10,

    // Cache durations (in seconds)
    CACHE: {
        FEED: 60, // 1 minute
        USER: 300, // 5 minutes
        POST: 300, // 5 minutes
        SEARCH: 60, // 1 minute
    },
} as const;

/**
 * Supported image types
 */
export const SUPPORTED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
] as const;
