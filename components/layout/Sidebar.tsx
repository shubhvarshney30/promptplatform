"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const sidebarLinks = [
    { href: "/feed", label: "Home", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/trending", label: "Trending", icon: "🔥" },
    { href: "/saved", label: "Saved", icon: "🔖" },
    { href: "/create", label: "Create", icon: "➕" },
];

const categories = [
    { label: "AI Art", icon: "🎨" },
    { label: "Photography", icon: "📷" },
    { label: "Characters", icon: "👤" },
    { label: "Marketing", icon: "📝" },
    { label: "Code", icon: "💻" },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-gray-200 bg-white p-4 lg:block dark:border-gray-800 dark:bg-gray-900">
            {/* Main Navigation */}
            <nav className="space-y-1">
                {sidebarLinks.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            pathname === link.href
                                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30"
                                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        )}
                    >
                        <span className="text-lg">{link.icon}</span>
                        {link.label}
                    </Link>
                ))}
            </nav>

            {/* Divider */}
            <div className="my-6 border-t border-gray-200 dark:border-gray-800" />

            {/* Categories */}
            <div>
                <h3 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Categories
                </h3>
                <nav className="space-y-1">
                    {categories.map((category) => (
                        <Link
                            key={category.label}
                            href={`/explore?category=${category.label.toLowerCase()}`}
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <span>{category.icon}</span>
                            {category.label}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* Footer */}
            <div className="absolute bottom-4 left-4 right-4">
                <Link
                    href="/settings"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                    <span>⚙️</span>
                    Settings
                </Link>
            </div>
        </aside>
    );
}
