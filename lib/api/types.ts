/**
 * API Response types
 */
export interface ApiResponse<T = unknown> {
    success: boolean;
    data: T | null;
    error: ApiError | null;
    meta?: PaginationMeta;
}

export interface ApiError {
    code: string;
    message: string;
    fields?: Record<string, string>;
}

export interface PaginationMeta {
    cursor?: string;
    page?: number;
    per_page?: number;
    total?: number;
    hasMore?: boolean;
}

/**
 * API Client configuration
 */
export interface ApiClientConfig {
    baseUrl?: string;
    headers?: Record<string, string>;
}
