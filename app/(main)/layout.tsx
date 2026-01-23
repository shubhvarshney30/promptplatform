"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface MainLayoutProps {
    children: ReactNode;
}

const navLinks = [
    { href: "/feed", label: "Feed", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/trending", label: "Trending", icon: "🔥" },
];

const sidebarLinks = [
    { href: "/feed", label: "Home", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/trending", label: "Trending", icon: "🔥" },
    { href: "/saved", label: "Saved", icon: "🔖" },
    { href: "/create", label: "Create", icon: "➕" },
];

export default function MainLayout({ children }: MainLayoutProps) {
    const pathname = usePathname();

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
                    <div className="hidden flex-1 max-w-md mx-8 md:block">
                        <input
                            type="text"
                            placeholder="Search prompts, creators, tags..."
                            className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-white placeholder-gray-500 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </div>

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
                        <Link
                            href="/profile/me"
                            className="h-9 w-9 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]"
                        />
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
                        { href: "/notifications", icon: "🔔", label: "Alerts" },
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
