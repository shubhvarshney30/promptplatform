import { z } from "zod";

// Email validation
export const emailSchema = z.string().email("Invalid email address");

// Username validation
export const usernameSchema = z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores"
    );

// Password validation
export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters");

// Post validation
export const createPostSchema = z.object({
    title: z.string().min(1, "Title is required").max(200, "Title is too long"),
    description: z.string().max(2000).optional(),
    prompt_text: z.string().min(1, "Prompt is required").max(5000),
    negative_prompt: z.string().max(2000).optional(),
    ai_tool: z.string().min(1, "AI tool is required"),
    model_version: z.string().optional(),
    category: z.string().min(1, "Category is required"),
    tags: z.array(z.string()).max(10).optional(),
    is_nsfw: z.boolean().optional().default(false),
});

// Comment validation
export const commentSchema = z.object({
    content: z.string().min(1, "Comment cannot be empty").max(2000, "Comment is too long"),
});

// Profile update validation
export const updateProfileSchema = z.object({
    username: usernameSchema.optional(),
    bio: z.string().max(200, "Bio is too long").optional(),
    profile_picture_url: z.string().url().optional().nullable(),
});

// Login validation
export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
});

// Signup validation
export const signupSchema = z.object({
    email: emailSchema,
    username: usernameSchema,
    password: passwordSchema,
});

// Type exports
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
