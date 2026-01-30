"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Get the site URL from environment variable
const getSiteUrl = () => {
    return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
};

export type AuthResult = {
    error?: string;
    success?: boolean;
};

/**
 * Sign in with email and password
 */
export async function signIn(
    email: string,
    password: string
): Promise<AuthResult> {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: error.message };
    }

    return { success: true };
}

/**
 * Sign up with email, password, and username
 */
export async function signUp(
    email: string,
    password: string,
    username: string
): Promise<AuthResult> {
    const supabase = await createServerSupabaseClient();

    // Check if username is already taken
    const { data: existingUser } = await supabase
        .from("users")
        .select("username")
        .eq("username", username)
        .single();

    if (existingUser) {
        return { error: "Username already taken" };
    }

    const siteUrl = getSiteUrl();

    // Sign up the user
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username,
            },
            emailRedirectTo: `${siteUrl}/auth/confirm`,
        },
    });

    if (error) {
        return { error: error.message };
    }

    // Create user profile in database
    if (data.user) {
        const { error: profileError } = await supabase.from("users").insert({
            id: data.user.id,
            email: data.user.email,
            username,
            auth_provider: "email",
        });

        if (profileError) {
            console.error("Error creating user profile:", profileError);
            // Don't return error as auth succeeded
        }
    }

    return { success: true };
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<void> {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
    redirect("/");
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<AuthResult> {
    const supabase = await createServerSupabaseClient();
    const siteUrl = getSiteUrl();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    });

    if (error) {
        return { error: error.message };
    }

    return { success: true };
}

/**
 * Update password (for reset password flow)
 */
export async function updatePassword(newPassword: string): Promise<AuthResult> {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.updateUser({
        password: newPassword,
    });

    if (error) {
        return { error: error.message };
    }

    return { success: true };
}

/**
 * Initiate Google OAuth sign in
 */
export async function signInWithGoogle(): Promise<{ url?: string; error?: string }> {
    const supabase = await createServerSupabaseClient();
    const siteUrl = getSiteUrl();

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${siteUrl}/auth/callback`,
            queryParams: {
                access_type: "offline",
                prompt: "consent",
            },
        },
    });

    if (error) {
        return { error: error.message };
    }

    return { url: data.url };
}

/**
 * Get current user session
 */
export async function getSession() {
    const supabase = await createServerSupabaseClient();
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

/**
 * Get current user
 */
export async function getUser() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}
