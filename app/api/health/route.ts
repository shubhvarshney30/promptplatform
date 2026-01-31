import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * GET /api/health
 * 
 * Keep-alive endpoint to prevent Supabase from going into sleep mode.
 * Call this endpoint periodically (e.g., every 10 hours via cron job).
 * 
 * Services like cron-job.org, UptimeRobot, or GitHub Actions can ping this.
 */
export async function GET() {
    try {
        const supabase = await createServerSupabaseClient();

        // Simple query to keep the database awake
        const { count, error } = await supabase
            .from("users")
            .select("*", { count: "exact", head: true });

        if (error) {
            return NextResponse.json({
                status: "error",
                message: error.message,
                timestamp: new Date().toISOString(),
            }, { status: 500 });
        }

        return NextResponse.json({
            status: "ok",
            message: "Supabase is awake",
            users_count: count,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        return NextResponse.json({
            status: "error",
            message: error instanceof Error ? error.message : "Unknown error",
            timestamp: new Date().toISOString(),
        }, { status: 500 });
    }
}
