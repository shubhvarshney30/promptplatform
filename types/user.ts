/**
 * User type definition
 */
export interface User {
    id: string;
    email: string;
    username: string;
    bio?: string | null;
    profile_picture_url?: string | null;
    is_creator: boolean;
    is_active: boolean;
    onboarding_completed?: boolean;
    interests?: string[];
    preferred_ai_tools?: string[];
    created_at: string;
    updated_at: string;

    // Computed fields (not in DB)
    posts_count?: number;
    followers_count?: number;
    following_count?: number;
}

/**
 * User profile for public display
 */
export interface UserProfile extends User {
    posts_count: number;
    followers_count: number;
    following_count: number;
    is_following?: boolean;
}

/**
 * User preferences
 */
export interface UserPreferences {
    email_notifications: boolean;
    push_notifications: boolean;
    theme: "light" | "dark" | "system";
    language: string;
}
