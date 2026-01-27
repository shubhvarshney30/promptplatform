"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

interface UserProfile {
    id: string;
    username: string;
    email: string;
    profile_picture_url: string | null;
    bio: string | null;
    is_creator: boolean;
    verified_badge: boolean;
    posts_count: number;
    followers_count: number;
    following_count: number;
    needs_username?: boolean;
}

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const supabase = createClient();

        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
                // Fetch user profile from database
                fetchProfile();
            } else {
                setIsLoading(false);
            }
        });

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
                fetchProfile();
            } else {
                setProfile(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await fetch("/api/users/me");
            const data = await res.json();

            if (data.success && data.data) {
                setProfile(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Refresh profile data
    const refreshProfile = () => {
        if (user) {
            fetchProfile();
        }
    };

    return {
        user,
        session,
        profile,
        isLoading,
        isAuthenticated: !!user,
        // Convenience getters from profile
        username: profile?.username,
        avatarUrl: profile?.profile_picture_url || user?.user_metadata?.avatar_url,
        needsUsername: profile?.needs_username === true,
        refreshProfile,
    };
}
