/**
 * Telegram Bot Integration for PromptGo
 * Main entry point - exports all modules
 */

// Types
export type {
    TelegramConfig,
    ParsedMessage,
    GeneratedMetadata,
    QueueItem,
    ListenerStatus,
    AuthState,
    QueueStats,
} from "./types";

// Config
export {
    getConfig,
    hasRequiredConfig,
    hasTargetUser,
    hasGeminiConfig,
    clearConfigCache,
} from "./config";

// Client
export {
    getClient,
    getAuthState,
    resetAuthState,
    startAuth,
    verifyCode,
    verifyPassword,
    startListening,
    stopListening,
    isConnected,
    getSessionString,
    disconnect,
} from "./client";

// Parser
export {
    parseMessage,
    extractNegativePrompt,
} from "./parser";

// AI Generator
export {
    generateMetadata,
} from "./ai-generator";

// Queue
export {
    addToQueue,
    getQueueStatus,
    getQueueItems,
    getQueueItem,
    removeFromQueue,
    clearProcessedItems,
    setProcessor,
    startProcessing,
    stopProcessing,
    resetQueue,
    getStats,
} from "./queue";

// Uploader
export {
    processQueueItem,
} from "./uploader";
