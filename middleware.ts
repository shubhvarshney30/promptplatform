import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Routes that require authentication
const protectedRoutes = [
    "/feed",
    "/explore",
    "/trending",
    "/create",
    "/saved",
    "/notifications",
    "/settings",
    "/profile",
    "/community",
];

// Routes that should redirect to feed if already authenticated
const authRoutes = ["/login", "/signup", "/forgot-password"];

export async function middleware(request: NextRequest) {
    // Update session (refresh tokens if needed)
    const response = await updateSession(request);

    const { pathname } = request.nextUrl;

    // Check if route is protected or auth route
    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route)
    );
    const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

    // Get user from the response cookies (session was just refreshed)
    const supabaseResponse = response;

    // For protected routes, check if user is authenticated
    if (isProtectedRoute || isAuthRoute) {
        // We need to create a new client to check auth status
        const { createServerClient } = await import("@supabase/ssr");

        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return request.cookies.get(name)?.value;
                    },
                    set() { },
                    remove() { },
                },
            }
        );

        const {
            data: { user },
        } = await supabase.auth.getUser();

        // Redirect to login if accessing protected route without auth
        if (isProtectedRoute && !user) {
            const loginUrl = new URL("/login", request.url);
            loginUrl.searchParams.set("redirect", pathname);
            return NextResponse.redirect(loginUrl);
        }

        // Redirect to feed if accessing auth routes while authenticated
        if (isAuthRoute && user) {
            return NextResponse.redirect(new URL("/feed", request.url));
        }
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         * - api routes (handled separately)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
