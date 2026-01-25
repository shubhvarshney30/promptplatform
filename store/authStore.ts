import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { User } from "@/types/user";
import { createClient } from "@/lib/supabase/client";

interface AuthState {
    user: User | null;
    supabaseUser: SupabaseUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setSupabaseUser: (user: SupabaseUser | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => Promise<void>;
    initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            supabaseUser: null,
            isAuthenticated: false,
            isLoading: true,

            setUser: (user) =>
                set({
                    user,
                    isAuthenticated: !!user,
                    isLoading: false,
                }),

            setSupabaseUser: (supabaseUser) =>
                set({
                    supabaseUser,
                    isAuthenticated: !!supabaseUser,
                    isLoading: false,
                }),

            setLoading: (isLoading) => set({ isLoading }),

            logout: async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                set({
                    user: null,
                    supabaseUser: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            },

            initialize: async () => {
                const supabase = createClient();

                // Get current session
                const {
                    data: { session },
                } = await supabase.auth.getSession();

                if (session?.user) {
                    set({
                        supabaseUser: session.user,
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    // Optionally fetch full user profile
                    const { data: userProfile } = await supabase
                        .from("users")
                        .select("*")
                        .eq("id", session.user.id)
                        .single();

                    if (userProfile) {
                        set({ user: userProfile as User });
                    }
                } else {
                    set({
                        user: null,
                        supabaseUser: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                }

                // Listen for auth changes
                supabase.auth.onAuthStateChange(async (_event, session) => {
                    if (session?.user) {
                        set({
                            supabaseUser: session.user,
                            isAuthenticated: true,
                        });

                        // Fetch user profile on auth change
                        const { data: userProfile } = await supabase
                            .from("users")
                            .select("*")
                            .eq("id", session.user.id)
                            .single();

                        if (userProfile) {
                            set({ user: userProfile as User });
                        }
                    } else {
                        set({
                            user: null,
                            supabaseUser: null,
                            isAuthenticated: false,
                        });
                    }
                });
            },
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
