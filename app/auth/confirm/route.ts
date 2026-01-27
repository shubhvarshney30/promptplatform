import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Get the site URL from environment variable
const getSiteUrl = () => {
    return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
};

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const token_hash = searchParams.get("token_hash");
    const type = searchParams.get("type");
    const siteUrl = getSiteUrl();

    // Handle email confirmation with token_hash (newer Supabase format)
    if (token_hash && type === "email") {
        const supabase = await createServerSupabaseClient();
        const { error } = await supabase.auth.verifyOtp({
            token_hash,
            type: "email",
        });

        if (!error) {
            return NextResponse.redirect(`${siteUrl}/login?verified=true`);
        }

        return NextResponse.redirect(`${siteUrl}/login?error=verification_failed`);
    }

    // Handle email confirmation with code (older format)
    if (code) {
        const supabase = await createServerSupabaseClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Successfully verified - redirect to login with success message
            return NextResponse.redirect(`${siteUrl}/login?verified=true`);
        }

        return NextResponse.redirect(`${siteUrl}/login?error=verification_failed`);
    }

    // No code or token - redirect to login
    return NextResponse.redirect(`${siteUrl}/login`);
}
