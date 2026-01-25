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
            // Check if user profile exists, if not create one
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (user) {
                const { data: existingProfile } = await supabase
                    .from("users")
                    .select("id")
                    .eq("id", user.id)
                    .single();

                if (!existingProfile) {
                    // Create user profile for OAuth users
                    const username =
                        user.user_metadata?.full_name?.toLowerCase().replace(/\s+/g, "_") ||
                        user.email?.split("@")[0] ||
                        `user_${user.id.slice(0, 8)}`;

                    await supabase.from("users").insert({
                        id: user.id,
                        email: user.email,
                        username,
                        profile_picture_url: user.user_metadata?.avatar_url,
                        auth_provider: "google",
                    });

                    // Redirect new OAuth users to onboarding
                    return NextResponse.redirect(`${siteUrl}/welcome`);
                }
            }

            return NextResponse.redirect(`${siteUrl}${next}`);
        }
    }

    // Return the user to an error page with instructions
    return NextResponse.redirect(`${siteUrl}/login?error=auth_callback_error`);
}
