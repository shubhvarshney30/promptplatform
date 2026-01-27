"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

export function Navbar() {
    const pathname = usePathname();

    const navLinks = [
        { href: "/feed", label: "Feed" },
        { href: "/explore", label: "Explore" },
        { href: "/trending", label: "Trending" },
    ];

    return (
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-indigo-600">PromptsAi</span>
                </Link>

                {/* Search Bar */}
                <div className="hidden flex-1 max-w-md mx-8 md:block">
                    <input
                        type="text"
                        placeholder="Search prompts, creators, tags..."
                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800"
                    />
                </div>

                {/* Navigation */}
                <nav className="hidden items-center gap-6 md:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-indigo-600",
                                pathname === link.href
                                    ? "text-indigo-600"
                                    : "text-gray-600 dark:text-gray-400"
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-4">
                    <Link
                        href="/create"
                        className="hidden rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 sm:block"
                    >
                        Create Post
                    </Link>

                    {/* Notification Bell */}
                    <Link
                        href="/notifications"
                        className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                    >
                        <span className="text-xl">🔔</span>
                        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
                    </Link>

                    {/* Profile */}
                    <Link
                        href="/profile/me"
                        className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400"
                    />
                </div>
            </div>
        </header>
    );
}
