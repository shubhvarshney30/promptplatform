import type { User } from "./user";

/**
 * Post type definition
 */
export interface Post {
    id: string;
    user_id: string;
    title: string;
    description?: string | null;
    image_url: string;
    prompt_text: string;
    negative_prompt?: string | null;
    ai_tool: string;
    model_version?: string | null;
    category: string;
    tags?: string[];
    likes_count: number;
    comments_count: number;
    saves_count: number;
    views_count: number;
    is_published: boolean;
    is_nsfw: boolean;
    created_at: string;
    updated_at: string;

    // Joined fields
    user?: User;

    // User interaction state
    is_liked?: boolean;
    is_saved?: boolean;
}

/**
 * Post creation input
 */
export interface CreatePostInput {
    title: string;
    description?: string;
    image_url: string;
    prompt_text: string;
    negative_prompt?: string;
    ai_tool: string;
    model_version?: string;
    category: string;
    tags?: string[];
    is_nsfw?: boolean;
}

/**
 * Post update input
 */
export interface UpdatePostInput {
    title?: string;
    description?: string;
    prompt_text?: string;
    negative_prompt?: string;
    tags?: string[];
    is_nsfw?: boolean;
}
