/**
 * Telegram Auth API Routes
 * Handles authentication flow for Telegram MTProto
 */

import { NextRequest, NextResponse } from "next/server";
import {
    startAuth,
    verifyCode,
    verifyPassword,
    getAuthState,
    hasRequiredConfig,
} from "@/lib/telegram";

// GET /api/telegram/auth - Get auth status
export async function GET() {
    try {
        if (!hasRequiredConfig()) {
            return NextResponse.json({
                success: false,
                error: "Telegram API credentials not configured",
                data: { configured: false },
            }, { status: 400 });
        }

        const state = getAuthState();
        return NextResponse.json({
            success: true,
            data: { ...state, configured: true },
        });
    } catch (error) {
        console.error("[Telegram Auth] Status error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to get auth status" },
            { status: 500 }
        );
    }
}

// POST /api/telegram/auth - Auth actions
export async function POST(request: NextRequest) {
    try {
        if (!hasRequiredConfig()) {
            return NextResponse.json({
                success: false,
                error: "Telegram API credentials not configured. Set TELEGRAM_API_ID and TELEGRAM_API_HASH in .env.local",
            }, { status: 400 });
        }

        const body = await request.json();
        const { action, phoneNumber, code, password } = body;

        switch (action) {
            case "start": {
                if (!phoneNumber) {
                    return NextResponse.json(
                        { success: false, error: "Phone number is required" },
                        { status: 400 }
                    );
                }

                const result = await startAuth(phoneNumber);
                return NextResponse.json({
                    success: true,
                    data: result,
                    message: "Verification code sent to your Telegram",
                });
            }

            case "verify-code": {
                if (!code) {
                    return NextResponse.json(
                        { success: false, error: "Verification code is required" },
                        { status: 400 }
                    );
                }

                const result = await verifyCode(code);
                return NextResponse.json({
                    success: true,
                    data: result,
                    message: result.requiresPassword
                        ? "2FA password required"
                        : "Authentication successful",
                });
            }

            case "verify-password": {
                if (!password) {
                    return NextResponse.json(
                        { success: false, error: "Password is required" },
                        { status: 400 }
                    );
                }

                const result = await verifyPassword(password);
                return NextResponse.json({
                    success: true,
                    data: result,
                    message: "Authentication successful",
                });
            }

            default:
                return NextResponse.json(
                    { success: false, error: "Invalid action. Use: start, verify-code, verify-password" },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error("[Telegram Auth] Error:", error);
        const message = error instanceof Error ? error.message : "Authentication failed";
        return NextResponse.json(
            { success: false, error: message },
            { status: 500 }
        );
    }
}
