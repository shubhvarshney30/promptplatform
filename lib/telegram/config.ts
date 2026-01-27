/**
 * Telegram Bot Configuration for PromptGo
 * Centralized config management with validation
 */

export interface TelegramConfig {
    apiId: number;
    apiHash: string;
    session: string;
    targetUserId: string;
    geminiApiKey: string;
}

let cachedConfig: TelegramConfig | null = null;

/**
 * Get and validate Telegram configuration from environment
 * Caches the result to avoid repeated parsing
 */
export function getConfig(): TelegramConfig {
    if (cachedConfig) return cachedConfig;

    const rawApiId = process.env.TELEGRAM_API_ID || "";
    const apiHash = process.env.TELEGRAM_API_HASH || "";
    const session = process.env.TELEGRAM_SESSION || "";
    const targetUserId = process.env.TELEGRAM_BOT_TARGET_USER_ID || "";
    const geminiApiKey = process.env.GEMINI_API_KEY || "";

    // Validate required fields
    const errors: string[] = [];

    // Check if API_ID looks like an IP address (common mistake)
    if (rawApiId.includes(".") || rawApiId.includes(":")) {
        errors.push("TELEGRAM_API_ID should be a NUMBER (e.g., 12345678), not an IP address. Get it from https://my.telegram.org/apps");
    }

    const apiId = parseInt(rawApiId, 10);

    if (!apiId || apiId === 0 || isNaN(apiId)) {
        errors.push("TELEGRAM_API_ID is required and must be a valid number");
    }

    // Check if API_HASH looks like an RSA key (common mistake)
    if (apiHash.length > 50) {
        errors.push("TELEGRAM_API_HASH should be a 32-character hex string, not an RSA key. Get it from https://my.telegram.org/apps");
    }

    if (!apiHash) {
        errors.push("TELEGRAM_API_HASH is required");
    }

    if (errors.length > 0) {
        throw new Error(`Telegram config error:\n  - ${errors.join("\n  - ")}`);
    }

    cachedConfig = { apiId, apiHash, session, targetUserId, geminiApiKey };
    return cachedConfig;
}

/**
 * Check if required config is present
 */
export function hasRequiredConfig(): boolean {
    try {
        getConfig();
        return true;
    } catch {
        return false;
    }
}

/**
 * Check if target user is configured
 */
export function hasTargetUser(): boolean {
    try {
        const config = getConfig();
        return !!config.targetUserId;
    } catch {
        return false;
    }
}

/**
 * Check if Gemini API is configured
 */
export function hasGeminiConfig(): boolean {
    try {
        const config = getConfig();
        return !!config.geminiApiKey;
    } catch {
        return false;
    }
}

/**
 * Clear cached config (useful for testing)
 */
export function clearConfigCache(): void {
    cachedConfig = null;
}
