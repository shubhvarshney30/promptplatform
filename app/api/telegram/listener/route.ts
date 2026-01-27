/**
 * Telegram Listener API Routes
 * Start/stop/status for the channel listener
 */

import { NextRequest, NextResponse } from "next/server";
import {
    startListening,
    stopListening,
    isConnected,
    getAuthState,
    hasRequiredConfig,
    parseMessage,
    generateMetadata,
    addToQueue,
    getQueueStatus,
    getStats,
    setProcessor,
    startProcessing,
    stopProcessing,
    processQueueItem,
} from "@/lib/telegram";
import type { NewMessageEvent } from "telegram/events";

// Listener state
let listenerActive = false;

// GET /api/telegram/listener - Get status
export async function GET() {
    try {
        if (!hasRequiredConfig()) {
            return NextResponse.json({
                success: false,
                error: "Telegram not configured",
                data: { configured: false },
            }, { status: 400 });
        }

        const connected = await isConnected();
        const authState = getAuthState();
        const queueStatus = getQueueStatus();
        const stats = getStats();

        return NextResponse.json({
            success: true,
            data: {
                configured: true,
                isRunning: listenerActive,
                isConnected: connected,
                isAuthenticated: authState.isAuthenticated,
                queue: {
                    size: queueStatus.queueSize,
                    processed: stats.completed,
                    failed: stats.failed,
                    isProcessing: stats.isProcessing,
                },
                lastActivity: queueStatus.lastActivity,
            },
        });
    } catch (error) {
        console.error("[Telegram Listener] Status error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to get status" },
            { status: 500 }
        );
    }
}

// POST /api/telegram/listener - Start or stop
export async function POST(request: NextRequest) {
    try {
        if (!hasRequiredConfig()) {
            return NextResponse.json({
                success: false,
                error: "Telegram not configured. Set TELEGRAM_API_ID and TELEGRAM_API_HASH.",
            }, { status: 400 });
        }

        const body = await request.json();
        const { action } = body;

        switch (action) {
            case "start": {
                if (listenerActive) {
                    return NextResponse.json({
                        success: true,
                        message: "Listener is already running",
                    });
                }

                // Set up processor
                setProcessor(processQueueItem);

                // Message handler
                const handleMessage = async (event: NewMessageEvent) => {
                    try {
                        const parsed = await parseMessage(event);
                        if (!parsed) return;

                        console.log(`[Listener] New prompt from "${parsed.channelTitle}"`);

                        const metadata = await generateMetadata(parsed.promptText);
                        console.log(`[Listener] Generated: "${metadata.title}"`);

                        addToQueue(parsed, metadata);
                    } catch (error) {
                        console.error("[Listener] Handler error:", error);
                    }
                };

                await startListening(handleMessage);
                listenerActive = true;
                startProcessing();

                return NextResponse.json({
                    success: true,
                    message: "Listener started",
                });
            }

            case "stop": {
                if (!listenerActive) {
                    return NextResponse.json({
                        success: true,
                        message: "Listener is not running",
                    });
                }

                await stopListening();
                stopProcessing();
                listenerActive = false;

                return NextResponse.json({
                    success: true,
                    message: "Listener stopped",
                });
            }

            default:
                return NextResponse.json(
                    { success: false, error: "Invalid action. Use: start, stop" },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error("[Telegram Listener] Error:", error);
        const message = error instanceof Error ? error.message : "Operation failed";
        return NextResponse.json(
            { success: false, error: message },
            { status: 500 }
        );
    }
}
