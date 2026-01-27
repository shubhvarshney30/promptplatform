/**
 * Telegram Queue API Routes
 * View and manage the upload queue
 */

import { NextRequest, NextResponse } from "next/server";
import {
    getQueueItems,
    removeFromQueue,
    clearProcessedItems,
    getStats,
} from "@/lib/telegram";

// Sanitize items for JSON response (remove large buffers)
function sanitizeItems<T extends { message: { imageBuffer: Buffer | null; rawMessage: unknown } }>(
    items: T[]
) {
    return items.map(item => ({
        ...item,
        message: {
            ...item.message,
            imageBuffer: item.message.imageBuffer ? `[Buffer: ${item.message.imageBuffer.length} bytes]` : null,
            rawMessage: undefined,
        },
    }));
}

// GET /api/telegram/queue - Get queue items
export async function GET() {
    try {
        const items = getQueueItems();
        const stats = getStats();

        return NextResponse.json({
            success: true,
            data: {
                items: {
                    pending: sanitizeItems(items.pending),
                    processing: sanitizeItems(items.processing),
                    completed: sanitizeItems(items.completed).slice(-20), // Last 20
                    failed: sanitizeItems(items.failed),
                },
                stats,
            },
        });
    } catch (error) {
        console.error("[Telegram Queue] Fetch error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to get queue" },
            { status: 500 }
        );
    }
}

// DELETE /api/telegram/queue - Remove item or clear
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const itemId = searchParams.get("id");
        const clearAll = searchParams.get("clear") === "true";

        if (clearAll) {
            const removed = clearProcessedItems();
            return NextResponse.json({
                success: true,
                message: `Cleared ${removed} processed items`,
                removed,
            });
        }

        if (!itemId) {
            return NextResponse.json(
                { success: false, error: "Item ID required. Use ?id=<id> or ?clear=true" },
                { status: 400 }
            );
        }

        const removed = removeFromQueue(itemId);

        if (!removed) {
            return NextResponse.json(
                { success: false, error: "Item not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Item removed",
        });
    } catch (error) {
        console.error("[Telegram Queue] Delete error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to delete" },
            { status: 500 }
        );
    }
}
