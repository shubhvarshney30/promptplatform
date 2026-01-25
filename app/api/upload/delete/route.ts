import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { deleteImage } from "@/lib/cloudinary";

export async function DELETE(request: NextRequest) {
    try {
        // Check authentication
        const supabase = await createServerSupabaseClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get public_id from request body
        const { public_id } = await request.json();

        if (!public_id) {
            return NextResponse.json(
                { error: "public_id is required" },
                { status: 400 }
            );
        }

        // Verify user owns the image (optional security check)
        // You might want to check if the image belongs to one of the user's posts

        // Delete from Cloudinary
        const success = await deleteImage(public_id);

        if (!success) {
            return NextResponse.json(
                { error: "Failed to delete image" },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Image deleted successfully",
        });
    } catch (error) {
        console.error("Delete error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
