/**
 * Telegram MTProto Client for PromptGo
 * Refactored with better error handling and singleton management
 */

import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { NewMessage, NewMessageEvent } from "telegram/events";
import { getConfig } from "./config";
import type { AuthState } from "./types";

// Singleton state
let client: TelegramClient | null = null;
let authState: AuthState = {
    isAwaitingCode: false,
    isAwaitingPassword: false,
    isAuthenticated: false,
};
let messageHandler: ((event: NewMessageEvent) => Promise<void>) | null = null;

/**
 * Get or create the Telegram client (singleton)
 */
export async function getClient(): Promise<TelegramClient> {
    if (client) return client;

    const config = getConfig();
    const session = new StringSession(config.session);

    client = new TelegramClient(session, config.apiId, config.apiHash, {
        connectionRetries: 5,
        retryDelay: 1000,
    });

    return client;
}

/**
 * Ensure client is connected
 */
async function ensureConnected(): Promise<TelegramClient> {
    const c = await getClient();
    if (!c.connected) {
        await c.connect();
    }
    return c;
}

/**
 * Get current authentication state
 */
export function getAuthState(): AuthState {
    return { ...authState };
}

/**
 * Reset auth state
 */
export function resetAuthState(): void {
    authState = {
        isAwaitingCode: false,
        isAwaitingPassword: false,
        isAuthenticated: false,
    };
}

/**
 * Start authentication with phone number
 */
export async function startAuth(phoneNumber: string): Promise<{ success: boolean; requiresCode: boolean }> {
    const c = await ensureConnected();
    const config = getConfig();

    const result = await c.sendCode(
        { apiId: config.apiId, apiHash: config.apiHash },
        phoneNumber
    );

    authState = {
        phoneNumber,
        phoneCodeHash: result.phoneCodeHash,
        isAwaitingCode: true,
        isAwaitingPassword: false,
        isAuthenticated: false,
    };

    return { success: true, requiresCode: true };
}

/**
 * Verify the code sent to phone
 */
export async function verifyCode(code: string): Promise<{ success: boolean; requiresPassword?: boolean }> {
    if (!authState.phoneNumber || !authState.phoneCodeHash) {
        throw new Error("Authentication not started. Call startAuth first.");
    }

    const c = await getClient();

    try {
        await c.invoke({
            _: "auth.signIn",
            phoneNumber: authState.phoneNumber,
            phoneCodeHash: authState.phoneCodeHash,
            phoneCode: code,
        } as never);

        authState.isAwaitingCode = false;
        authState.isAuthenticated = true;

        logSessionString();
        return { success: true };
    } catch (error: unknown) {
        const err = error as { errorMessage?: string };
        if (err.errorMessage === "SESSION_PASSWORD_NEEDED") {
            authState.isAwaitingCode = false;
            authState.isAwaitingPassword = true;
            return { success: true, requiresPassword: true };
        }
        throw error;
    }
}

/**
 * Verify 2FA password
 */
export async function verifyPassword(password: string): Promise<{ success: boolean }> {
    const c = await getClient();
    const config = getConfig();

    await c.signInWithPassword(
        { apiId: config.apiId, apiHash: config.apiHash },
        {
            password: async () => password,
            onError: (err) => { throw err; }
        }
    );

    authState.isAwaitingPassword = false;
    authState.isAuthenticated = true;

    logSessionString();
    return { success: true };
}

/**
 * Log session string for persistence
 */
function logSessionString(): void {
    if (!client) return;
    const sessionString = (client.session as StringSession).save();
    console.log("\n📝 Save this session string to TELEGRAM_SESSION in .env.local:");
    console.log(`TELEGRAM_SESSION=${sessionString}\n`);
}

/**
 * Start listening for new messages
 */
export async function startListening(
    handler: (event: NewMessageEvent) => Promise<void>
): Promise<void> {
    const c = await ensureConnected();

    // Verify authentication
    try {
        await c.getMe();
        authState.isAuthenticated = true;
    } catch {
        throw new Error("Not authenticated. Please complete authentication first.");
    }

    messageHandler = handler;

    c.addEventHandler(async (event: NewMessageEvent) => {
        try {
            if (messageHandler) {
                await messageHandler(event);
            }
        } catch (error) {
            console.error("[Client] Message handler error:", error);
        }
    }, new NewMessage({}));

    console.log("[Client] Started listening for new messages");
}

/**
 * Stop listening and disconnect
 */
export async function stopListening(): Promise<void> {
    messageHandler = null;
    if (client?.connected) {
        await client.disconnect();
    }
    console.log("[Client] Stopped listening");
}

/**
 * Check if client is connected
 */
export async function isConnected(): Promise<boolean> {
    return client?.connected ?? false;
}

/**
 * Get the session string for persistence
 */
export async function getSessionString(): Promise<string | null> {
    if (!client) return null;
    return (client.session as StringSession).save();
}

/**
 * Disconnect and cleanup
 */
export async function disconnect(): Promise<void> {
    messageHandler = null;
    if (client) {
        if (client.connected) {
            await client.disconnect();
        }
        client = null;
    }
    resetAuthState();
}
