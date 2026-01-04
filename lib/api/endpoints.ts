/**
 * API endpoint constants
 */
export const API_ENDPOINTS = {
    // Auth
    AUTH: {
        SIGNUP: "/api/auth/signup",
        LOGIN: "/api/auth/login",
        LOGOUT: "/api/auth/logout",
        REFRESH: "/api/auth/refresh",
        RESET_PASSWORD: "/api/auth/reset-password",
    },

    // Users
    USERS: {
        ME: "/api/users/me",
        BY_USERNAME: (username: string) => `/api/users/${username}`,
    },

    // Posts
    POSTS: {
        LIST: "/api/posts",
        BY_ID: (id: string) => `/api/posts/${id}`,
        LIKE: (id: string) => `/api/posts/${id}/like`,
        SAVE: (id: string) => `/api/posts/${id}/save`,
        COMMENTS: (id: string) => `/api/posts/${id}/comments`,
    },

    // Comments
    COMMENTS: {
        BY_ID: (id: string) => `/api/comments/${id}`,
    },

    // AI
    AI: {
        ENHANCE_PROMPT: "/api/ai/enhance-prompt",
    },

    // Search
    SEARCH: "/api/search",

    // Notifications
    NOTIFICATIONS: {
        LIST: "/api/notifications",
        READ: "/api/notifications/read",
    },

    // Upload
    UPLOAD: {
        IMAGE: "/api/upload/image",
    },
} as const;
