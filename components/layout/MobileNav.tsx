"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const mobileNavLinks = [
    { href: "/feed", label: "Home", icon: "🏠" },
    { href: "/explore", label: "Explore", icon: "🔍" },
    { href: "/create", label: "Create", icon: "➕" },
    { href: "/notifications", label: "Alerts", icon: "🔔" },
    { href: "/profile/me", label: "Profile", icon: "👤" },
];

export function MobileNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white lg:hidden dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-around">
                {mobileNavLinks.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                            "flex flex-1 flex-col items-center gap-1 py-3 text-xs",
                            pathname === link.href
                                ? "text-indigo-600"
                                : "text-gray-600 dark:text-gray-400"
                        )}
                    >
                        <span className="text-xl">{link.icon}</span>
                        <span>{link.label}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
}
