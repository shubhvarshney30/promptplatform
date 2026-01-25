"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { signOut } from "@/app/auth/actions";

interface MainLayoutProps {
    children: ReactNode;
}

const navLinks = [
    { href: "/feed", label: "Feed", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/trending", label: "Trending", icon: "🔥" },
    { href: "/community", label: "Community", icon: "💬" },
];

const sidebarLinks = [
    { href: "/feed", label: "Home", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/trending", label: "Trending", icon: "🔥" },
    { href: "/community", label: "Community", icon: "💬" },
    { href: "/saved", label: "Saved", icon: "🔖" },
    { href: "/create", label: "Create", icon: "➕" },
];

export default function MainLayout({ children }: MainLayoutProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isLoading, isAuthenticated } = useAuth();

    const handleLogout = async () => {
        await signOut();
        router.push("/");
        router.refresh();
    };

    // Get user display info
    const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
    const avatarUrl = user?.user_metadata?.avatar_url;

    return (
        <div className="relative min-h-screen bg-black">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-xl font-semibold tracking-tight text-white">PromptGo</span>
                    </Link>

                    {/* Search Bar - Hidden on mobile */}
                    <form
                        className="hidden flex-1 max-w-md mx-8 md:block"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const query = formData.get("q") as string;
                            if (query?.trim()) {
                                router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                            }
                        }}
                    >
                        <input
                            type="text"
                            name="q"
                            placeholder="Search prompts, creators, tags..."
                            className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-white placeholder-gray-500 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </form>

                    {/* Center Nav - Hidden on mobile */}
                    <nav className="hidden items-center gap-6 md:flex">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`text-sm transition-colors ${pathname === link.href
                                    ? "text-white"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-3">
                        <Link
                            href="/create"
                            className="btn-primary hidden sm:inline-flex"
                        >
                            Create
                        </Link>
                        <Link
                            href="/notifications"
                            className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
                        >
                            <span className="text-lg">🔔</span>
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#A7F175]" />
                        </Link>

                        {/* User Menu */}
                        {isAuthenticated ? (
                            <div className="group relative">
                                <button className="flex items-center gap-2">
                                    {avatarUrl ? (
                                        <img
                                            src={avatarUrl}
                                            alt={displayName}
                                            className="h-9 w-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                                    )}
                                </button>

                                {/* Dropdown */}
                                <div className="invisible absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 bg-black/95 py-2 opacity-0 shadow-xl backdrop-blur-md transition-all group-hover:visible group-hover:opacity-100">
                                    <div className="border-b border-white/5 px-4 py-2">
                                        <p className="text-sm font-medium text-white truncate">{displayName}</p>
                                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                    </div>
                                    <Link
                                        href="/profile/me"
                                        className="block px-4 py-2 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
                                    >
                                        👤 Profile
                                    </Link>
                                    <Link
                                        href="/settings"
                                        className="block px-4 py-2 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
                                    >
                                        ⚙️ Settings
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="block w-full px-4 py-2 text-left text-sm text-gray-400 hover:bg-white/5 hover:text-white"
                                    >
                                        🚪 Log out
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="btn-secondary text-sm"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar - Hidden on mobile */}
                <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-white/5 bg-black p-4 lg:block">
                    <nav className="space-y-1">
                        {sidebarLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${pathname === link.href
                                    ? "bg-white/10 text-white"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <span className="text-lg">{link.icon}</span>
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Divider */}
                    <div className="my-6 border-t border-white/5" />

                    {/* Quick Links */}
                    <div className="space-y-1">
                        <Link
                            href="/settings"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
                        >
                            <span>⚙️</span>
                            Settings
                        </Link>
                        {isAuthenticated && (
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
                            >
                                <span>🚪</span>
                                Log out
                            </button>
                        )}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 px-4 py-6 lg:px-8">
                    <div className="mx-auto max-w-4xl">
                        {children}
                    </div>
                </main>
            </div>

            {/* Mobile Bottom Nav */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/5 bg-black/95 backdrop-blur-md lg:hidden">
                <div className="flex items-center justify-around py-2">
                    {[
                        { href: "/feed", icon: "🏠", label: "Home" },
                        { href: "/explore", icon: "🔍", label: "Explore" },
                        { href: "/create", icon: "➕", label: "Create" },
                        { href: "/community", icon: "💬", label: "Chat" },
                        { href: "/profile/me", icon: "👤", label: "Profile" },
                    ].map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex flex-col items-center gap-1 px-4 py-2 text-xs ${pathname === link.href
                                ? "text-[#A7F175]"
                                : "text-gray-500"
                                }`}
                        >
                            <span className="text-xl">{link.icon}</span>
                            <span>{link.label}</span>
                        </Link>
                    ))}
                </div>
            </nav>

            {/* Bottom padding for mobile nav */}
            <div className="h-20 lg:hidden" />
        </div>
    );
}
