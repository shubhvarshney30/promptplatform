/**
 * Post Upload Queue for PromptGo
 * Refactored with better state management and persistence
 */

import type { QueueItem, ParsedMessage, GeneratedMetadata, ListenerStatus } from "./types";

// Configuration
const PROCESS_INTERVAL_MS = 5000; // 5 seconds between uploads
const MAX_RETRIES = 3;
const MAX_QUEUE_SIZE = 100; // Prevent memory issues

// Queue state
interface QueueState {
    items: QueueItem[];
    isProcessing: boolean;
    processedCount: number;
    failedCount: number;
    lastActivity: Date | null;
}

const state: QueueState = {
    items: [],
    isProcessing: false,
    processedCount: 0,
    failedCount: 0,
    lastActivity: null,
};

// Processor callback type
type ProcessorFn = (item: QueueItem) => Promise<{
    success: boolean;
    postId?: string;
    error?: string;
}>;

let processor: ProcessorFn | null = null;
let processingInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Generate a unique ID
 */
function generateId(): string {
    return crypto.randomUUID();
}

/**
 * Add item to queue
 */
export function addToQueue(message: ParsedMessage, metadata?: GeneratedMetadata): QueueItem {
    // Prevent queue overflow
    if (state.items.length >= MAX_QUEUE_SIZE) {
        // Remove oldest completed/failed items
        const oldItems = state.items.filter(i =>
            i.status === "completed" || i.status === "failed"
        );
        if (oldItems.length > 0) {
            const toRemove = oldItems.slice(0, Math.ceil(oldItems.length / 2));
            toRemove.forEach(item => {
                const idx = state.items.indexOf(item);
                if (idx > -1) state.items.splice(idx, 1);
            });
        }
    }

    const item: QueueItem = {
        id: generateId(),
        status: "pending",
        message,
        metadata,
        createdAt: new Date(),
        retryCount: 0,
    };

    state.items.push(item);
    state.lastActivity = new Date();

    console.log(`[Queue] Added: ${item.id.slice(0, 8)} from "${message.channelTitle}"`);

    return item;
}

/**
 * Get queue status
 */
export function getQueueStatus(): ListenerStatus {
    return {
        isRunning: state.isProcessing,
        isAuthenticated: true,
        channelsMonitored: 0,
        queueSize: state.items.filter(i => i.status === "pending").length,
        processedCount: state.processedCount,
        failedCount: state.failedCount,
        lastActivity: state.lastActivity ?? undefined,
    };
}

/**
 * Get queue items by status
 */
export function getQueueItems() {
    return {
        pending: state.items.filter(i => i.status === "pending"),
        processing: state.items.filter(i => i.status === "processing"),
        completed: state.items.filter(i => i.status === "completed"),
        failed: state.items.filter(i => i.status === "failed"),
    };
}

/**
 * Get a specific item by ID
 */
export function getQueueItem(id: string): QueueItem | undefined {
    return state.items.find(i => i.id === id);
}

/**
 * Remove item from queue
 */
export function removeFromQueue(id: string): boolean {
    const index = state.items.findIndex(i => i.id === id);
    if (index > -1) {
        state.items.splice(index, 1);
        return true;
    }
    return false;
}

/**
 * Clear completed and failed items
 */
export function clearProcessedItems(): number {
    const before = state.items.length;
    state.items = state.items.filter(i =>
        i.status === "pending" || i.status === "processing"
    );
    return before - state.items.length;
}

/**
 * Set the processor function
 */
export function setProcessor(fn: ProcessorFn): void {
    processor = fn;
}

/**
 * Process next pending item
 */
async function processNextItem(): Promise<boolean> {
    if (!processor) {
        return false;
    }

    const item = state.items.find(i => i.status === "pending");
    if (!item) {
        return false;
    }

    item.status = "processing";
    state.lastActivity = new Date();

    console.log(`[Queue] Processing: ${item.id.slice(0, 8)}`);

    try {
        const result = await processor(item);

        if (result.success) {
            item.status = "completed";
            item.postId = result.postId;
            item.processedAt = new Date();
            state.processedCount++;
            console.log(`[Queue] ✅ Completed: ${item.id.slice(0, 8)} -> Post ${result.postId}`);
        } else {
            throw new Error(result.error || "Unknown error");
        }

        return true;
    } catch (error) {
        item.retryCount++;

        if (item.retryCount >= MAX_RETRIES) {
            item.status = "failed";
            item.error = error instanceof Error ? error.message : "Unknown error";
            state.failedCount++;
            console.error(`[Queue] ❌ Failed: ${item.id.slice(0, 8)} - ${item.error}`);
        } else {
            item.status = "pending";
            console.warn(`[Queue] ⚠️ Retry ${item.retryCount}/${MAX_RETRIES}: ${item.id.slice(0, 8)}`);
        }

        return false;
    }
}

/**
 * Start queue processing
 */
export function startProcessing(): void {
    if (state.isProcessing) {
        console.log("[Queue] Already processing");
        return;
    }

    state.isProcessing = true;
    console.log("[Queue] Started processing");

    // Process immediately, then set interval
    processNextItem();

    processingInterval = setInterval(async () => {
        if (!state.isProcessing) {
            if (processingInterval) {
                clearInterval(processingInterval);
                processingInterval = null;
            }
            return;
        }
        await processNextItem();
    }, PROCESS_INTERVAL_MS);
}

/**
 * Stop queue processing
 */
export function stopProcessing(): void {
    state.isProcessing = false;

    if (processingInterval) {
        clearInterval(processingInterval);
        processingInterval = null;
    }

    console.log("[Queue] Stopped processing");
}

/**
 * Reset queue state
 */
export function resetQueue(): void {
    stopProcessing();
    state.items = [];
    state.processedCount = 0;
    state.failedCount = 0;
    state.lastActivity = null;
}

/**
 * Get statistics
 */
export function getStats() {
    return {
        total: state.items.length,
        pending: state.items.filter(i => i.status === "pending").length,
        processing: state.items.filter(i => i.status === "processing").length,
        completed: state.processedCount,
        failed: state.failedCount,
        isProcessing: state.isProcessing,
    };
}
