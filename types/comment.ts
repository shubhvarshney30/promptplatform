import type { User } from "./user";

/**
 * Comment type definition
 */
export interface Comment {
    id: string;
    post_id: string;
    user_id: string;
    content: string;
    is_edited: boolean;
    created_at: string;
    updated_at: string;

    // Joined fields
    user?: User;
}

/**
 * Comment creation input
 */
export interface CreateCommentInput {
    content: string;
}

/**
 * Comment update input
 */
export interface UpdateCommentInput {
    content: string;
}
