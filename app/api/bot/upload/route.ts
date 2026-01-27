/**
 * Bot Upload API - For Telegram Scraper
 * Uploads images to Cloudinary without requiring user authentication
 */

import { NextRequest, NextResponse } from "next/server";
import { uploadImage, uploadPresets } from "@/lib/cloudinary";

// Max file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed image types
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: NextRequest) {
    try {
        // Validate bot is configured
        const targetUserId = process.env.TELEGRAM_BOT_TARGET_USER_ID;
        if (!targetUserId) {
            return NextResponse.json(
                { error: "Bot not configured" },
                { status: 403 }
            );
        }

        // Parse form data
        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const preset = (formData.get("preset") as keyof typeof uploadPresets) || "postImage";

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            );
        }

        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: "Invalid file type. Allowed: JPG, PNG, WebP, GIF" },
                { status: 400 }
            );
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: "File too large. Maximum size is 10MB" },
                { status: 400 }
            );
        }

        // Convert file to base64
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

        // Upload to Cloudinary
        const result = await uploadImage(base64, preset);

        if (!result.success) {
            return NextResponse.json(
                { error: result.error || "Upload failed" },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: result.data,
        });
    } catch (error) {
        console.error("[Bot Upload] Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
