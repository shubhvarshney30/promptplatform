/**
 * Application routes configuration
 */
export const routes = {
    // Public routes
    home: "/",
    login: "/login",
    signup: "/signup",
    forgotPassword: "/forgot-password",

    // Onboarding
    onboarding: {
        welcome: "/welcome",
        interests: "/interests",
        tools: "/tools",
    },

    // Main app
    feed: "/feed",
    trending: "/trending",
    explore: "/explore",
    search: "/search",
    create: "/create",
    saved: "/saved",
    notifications: "/notifications",
    settings: "/settings",

    // Dynamic routes
    post: (id: string) => `/post/${id}`,
    profile: (username: string) => `/profile/${username}`,
    myProfile: "/profile/me",
    category: (category: string) => `/explore?category=${category}`,
    tag: (tag: string) => `/search?q=${encodeURIComponent(`#${tag}`)}`,
} as const;

/**
 * Routes that require authentication
 */
export const protectedRoutes = [
    "/feed",
    "/create",
    "/saved",
    "/notifications",
    "/settings",
    "/profile/me",
    "/welcome",
    "/interests",
    "/tools",
];

/**
 * Routes that should redirect to feed if authenticated
 */
export const authRoutes = ["/login", "/signup", "/forgot-password"];

/**
 * Check if a path is protected
 */
export function isProtectedRoute(path: string): boolean {
    return protectedRoutes.some((route) => path.startsWith(route));
}

/**
 * Check if a path is an auth route
 */
export function isAuthRoute(path: string): boolean {
    return authRoutes.includes(path);
}
