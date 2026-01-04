import { createBrowserClient } from "@supabase/ssr";

/**
 * Creates a Supabase client for use in browser/client components
 */
export function createClient() {
    return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

/**
 * Get a singleton instance of the Supabase client
 */
let supabaseClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
    if (!supabaseClient) {
        supabaseClient = createClient();
    }
    return supabaseClient;
}
