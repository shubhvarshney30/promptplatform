import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Get the site URL from environment variable
const getSiteUrl = () => {
    return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
};

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const next = searchParams.get("next") ?? "/feed";
    const siteUrl = getSiteUrl();

    if (code) {
        const supabase = await createServerSupabaseClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Check if user profile exists
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (user) {
                const { data: existingProfile } = await supabase
                    .from("users")
                    .select("id, username")
                    .eq("id", user.id)
                    .single();

                if (!existingProfile) {
                    // New OAuth user without profile - redirect to username selection
                    return NextResponse.redirect(`${siteUrl}/choose-username`);
                }

                // Check if user has NO username at all (empty or null)
                if (!existingProfile.username || existingProfile.username.trim() === "") {
                    return NextResponse.redirect(`${siteUrl}/choose-username`);
                }

                // User has a profile and username - go to app
                // (even if username starts with "user_", let them use the app)
            }

            return NextResponse.redirect(`${siteUrl}${next}`);
        }
    }

    // Return the user to an error page with instructions
    return NextResponse.redirect(`${siteUrl}/login?error=auth_callback_error`);
}
