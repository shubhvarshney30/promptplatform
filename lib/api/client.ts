import type { ApiResponse, ApiClientConfig } from "./types";

/**
 * API Client for making HTTP requests
 */
class ApiClient {
    private baseUrl: string;
    private headers: Record<string, string>;

    constructor(config: ApiClientConfig = {}) {
        this.baseUrl = config.baseUrl || "";
        this.headers = {
            "Content-Type": "application/json",
            ...config.headers,
        };
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const url = `${this.baseUrl}${endpoint}`;

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...this.headers,
                    ...options.headers,
                },
            });

            const data = await response.json();
            return data as ApiResponse<T>;
        } catch (error) {
            return {
                success: false,
                data: null,
                error: {
                    code: "NETWORK_ERROR",
                    message: error instanceof Error ? error.message : "Network error",
                },
            };
        }
    }

    async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
        const url = params
            ? `${endpoint}?${new URLSearchParams(params).toString()}`
            : endpoint;
        return this.request<T>(url, { method: "GET" });
    }

    async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: "POST",
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async patch<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: "PATCH",
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: "DELETE" });
    }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for custom instances
export { ApiClient };
