/**
 * Telegram Bot Types for PromptGo
 */

export interface TelegramConfig {
    apiId: number;
    apiHash: string;
    session: string;
    targetUserId: string;
    geminiApiKey: string;
}

export interface ParsedMessage {
    messageId: number;
    channelId: string;
    channelTitle: string;
    promptText: string;
    imageBuffer: Buffer | null;
    timestamp: Date;
    rawMessage: unknown;
}

export interface GeneratedMetadata {
    title: string;
    description: string;
    tags: string[];
    aiTool: string;
    modelVersion: string;
    category: string;
    negativePrompt?: string;
}

export interface QueueItem {
    id: string;
    status: "pending" | "processing" | "completed" | "failed";
    message: ParsedMessage;
    metadata?: GeneratedMetadata;
    imageUrl?: string;
    postId?: string;
    error?: string;
    createdAt: Date;
    processedAt?: Date;
    retryCount: number;
}

export interface ListenerStatus {
    isRunning: boolean;
    isAuthenticated: boolean;
    channelsMonitored: number;
    queueSize: number;
    processedCount: number;
    failedCount: number;
    lastActivity?: Date;
}

export interface AuthState {
    phoneNumber?: string;
    phoneCodeHash?: string;
    isAwaitingCode: boolean;
    isAwaitingPassword: boolean;
    isAuthenticated: boolean;
}

export interface QueueStats {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    isProcessing: boolean;
}
