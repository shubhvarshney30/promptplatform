"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useNotificationCount } from "@/lib/hooks/useNotificationCount";
import { signOut } from "@/app/auth/actions";

interface MainLayoutProps {
    children: ReactNode;
}

// SVG Icon Components - Clean, consistent icons like Instagram
const HomeIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 1.5} className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
);

const SearchIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);

const ExploreIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
);

const TrendingIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
    </svg>
);

const CommunityIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
    </svg>
);

const NotificationsIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
);

const CreateIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={active ? 2 : 1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const SavedIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
    </svg>
);

const ProfileIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill={active ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const SettingsIcon = ({ active }: { active?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const MoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
);

// Logo Component
const LogoIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7">
        <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="18" cy="6" r="1.5" fill="currentColor" />
    </svg>
);

export default function MainLayout({ children }: MainLayoutProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, profile, isLoading, isAuthenticated } = useAuth();
    const unreadCount = useNotificationCount();
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [sidebarExpanded, setSidebarExpanded] = useState(false);

    const handleLogout = async () => {
        await signOut();
        router.push("/");
        router.refresh();
    };

    // Get user display info from profile (database) instead of user_metadata
    const displayName = profile?.username || user?.user_metadata?.full_name || "User";
    const avatarUrl = profile?.profile_picture_url || user?.user_metadata?.avatar_url;

    // Main navigation links
    const mainNavLinks = [
        { href: "/feed", label: "Home", Icon: HomeIcon },
        { href: "/search", label: "Search", Icon: SearchIcon },
        { href: "/explore", label: "Explore", Icon: ExploreIcon },
        { href: "/trending", label: "Trending", Icon: TrendingIcon },
        { href: "/community", label: "Community", Icon: CommunityIcon },
        { href: "/notifications", label: "Notifications", Icon: NotificationsIcon, badge: true },
        { href: "/create", label: "Create", Icon: CreateIcon },
        { href: "/saved", label: "Saved", Icon: SavedIcon },
    ];

    return (
        <div className="relative min-h-screen bg-black">
            {/* Sidebar - Collapsible on Hover */}
            <aside
                className={`fixed left-0 top-0 z-50 hidden h-screen flex-col border-r border-white/10 bg-black px-3 py-6 lg:flex transition-all duration-300 ease-in-out ${sidebarExpanded ? "w-[244px]" : "w-[72px]"
                    }`}
                onMouseEnter={() => setSidebarExpanded(true)}
                onMouseLeave={() => {
                    setSidebarExpanded(false);
                    setShowMoreMenu(false);
                }}
            >
                {/* Logo */}
                <Link href="/feed" className="mb-8 flex items-center px-3 py-2">
                    <div className="text-white flex-shrink-0">
                        <img src="/withoutbgLogoEdited.png" alt="logo" className="w-8 h-8" />
                    </div>
                    <span className={`ml-3 text-xl font-semibold tracking-tight text-white whitespace-nowrap transition-all duration-300 ${sidebarExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none w-0"
                        }`}>
                        PromptsAi
                    </span>
                </Link>

                {/* Navigation Links */}
                <nav className="flex-1 space-y-1">
                    {mainNavLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`group relative flex items-center gap-4 rounded-lg px-3 py-3 transition-all duration-200 hover:bg-white/10 ${isActive ? "font-semibold" : ""
                                    }`}
                            >
                                <div className={`relative flex-shrink-0 ${isActive ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                                    <link.Icon active={isActive} />
                                    {link.badge && unreadCount > 0 && (
                                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                                            {unreadCount > 99 ? "99+" : unreadCount}
                                        </span>
                                    )}
                                </div>
                                <span className={`whitespace-nowrap transition-all duration-300 ${sidebarExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden"
                                    } ${isActive ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                                    {link.label}
                                </span>
                            </Link>
                        );
                    })}

                    {/* Profile Link */}
                    <Link
                        href="/profile/me"
                        className={`group flex items-center gap-4 rounded-lg px-3 py-3 transition-all duration-200 hover:bg-white/10 ${pathname.startsWith("/profile") ? "font-semibold" : ""
                            }`}
                    >
                        <div className="relative flex-shrink-0">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={displayName}
                                    className={`h-6 w-6 rounded-full object-cover ring-2 ${pathname.startsWith("/profile") ? "ring-white" : "ring-transparent group-hover:ring-white/50"
                                        }`}
                                />
                            ) : (
                                <div className={`h-6 w-6 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-2 ${pathname.startsWith("/profile") ? "ring-white" : "ring-transparent"
                                    }`} />
                            )}
                        </div>
                        <span className={`whitespace-nowrap transition-all duration-300 ${sidebarExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden"
                            } ${pathname.startsWith("/profile") ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                            Profile
                        </span>
                    </Link>
                </nav>

                {/* Bottom Section - More Menu */}
                <div className="relative mt-auto space-y-1">
                    <button
                        onClick={() => setShowMoreMenu(!showMoreMenu)}
                        className="group flex w-full items-center gap-4 rounded-lg px-3 py-3 text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
                    >
                        <div className="flex-shrink-0">
                            <MoreIcon />
                        </div>
                        <span className={`whitespace-nowrap transition-all duration-300 ${sidebarExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden"
                            }`}>More</span>
                    </button>

                    {/* More Menu Dropdown */}
                    {showMoreMenu && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setShowMoreMenu(false)}
                            />
                            <div className="absolute bottom-full left-0 z-50 mb-2 w-64 rounded-xl border border-white/10 bg-[#262626] py-2 shadow-2xl">
                                <Link
                                    href="/settings"
                                    onClick={() => setShowMoreMenu(false)}
                                    className="flex items-center gap-4 px-4 py-3 text-gray-200 transition-colors hover:bg-white/10"
                                >
                                    <SettingsIcon />
                                    <span>Settings</span>
                                </Link>
                                {isAuthenticated && (
                                    <button
                                        onClick={() => {
                                            setShowMoreMenu(false);
                                            handleLogout();
                                        }}
                                        className="flex w-full items-center gap-4 px-4 py-3 text-gray-200 transition-colors hover:bg-white/10"
                                    >
                                        <LogoutIcon />
                                        <span>Log out</span>
                                    </button>
                                )}
                                {!isAuthenticated && (
                                    <Link
                                        href="/login"
                                        onClick={() => setShowMoreMenu(false)}
                                        className="flex items-center gap-4 px-4 py-3 text-gray-200 transition-colors hover:bg-white/10"
                                    >
                                        <ProfileIcon />
                                        <span>Log in</span>
                                    </Link>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </aside>

            {/* Main Content Area - Fixed left margin since sidebar is always collapsed */}
            <main className="min-h-screen pb-20 lg:ml-[72px] lg:pb-0">
                <div className="mx-auto max-w-[1080px] px-4 py-6 lg:px-8">
                    {children}
                </div>
            </main>

            {/* Mobile Floating Notification Button - Top Right */}
            <Link
                href="/notifications"
                className={`fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/90 backdrop-blur-sm transition-all lg:hidden ${pathname === "/notifications" ? "text-white" : "text-gray-400"
                    }`}
            >
                <NotificationsIcon active={pathname === "/notifications"} />
                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </Link>

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black lg:hidden">
                <div className="flex items-center justify-around py-2">
                    <Link
                        href="/feed"
                        className={`flex flex-col items-center gap-1 p-2 ${pathname === "/feed" ? "text-white" : "text-gray-500"}`}
                    >
                        <HomeIcon active={pathname === "/feed"} />
                    </Link>
                    <Link
                        href="/search"
                        className={`flex flex-col items-center gap-1 p-2 ${pathname === "/search" ? "text-white" : "text-gray-500"}`}
                    >
                        <SearchIcon active={pathname === "/search"} />
                    </Link>
                    <Link
                        href="/create"
                        className={`flex flex-col items-center gap-1 p-2 ${pathname === "/create" ? "text-white" : "text-gray-500"}`}
                    >
                        <CreateIcon active={pathname === "/create"} />
                    </Link>
                    <Link
                        href="/community"
                        className={`flex flex-col items-center gap-1 p-2 ${pathname === "/community" || pathname.startsWith("/community/") ? "text-white" : "text-gray-500"}`}
                    >
                        <CommunityIcon active={pathname === "/community" || pathname.startsWith("/community/")} />
                    </Link>
                    <Link
                        href="/profile/me"
                        className={`flex flex-col items-center gap-1 p-2 ${pathname.startsWith("/profile") ? "text-white" : "text-gray-500"}`}
                    >
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={displayName}
                                className={`h-6 w-6 rounded-full object-cover ring-2 ${pathname.startsWith("/profile") ? "ring-white" : "ring-transparent"
                                    }`}
                            />
                        ) : (
                            <div className={`h-6 w-6 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] ring-2 ${pathname.startsWith("/profile") ? "ring-white" : "ring-transparent"
                                }`} />
                        )}
                    </Link>
                </div>
            </nav>
        </div>
    );
}
