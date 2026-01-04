import { ReactNode } from "react";

interface MainLayoutProps {
    children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* TODO: Add Navbar component */}
            <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                    <span className="text-xl font-bold text-indigo-600">PromptGo</span>
                    {/* Navigation will be added here */}
                </div>
            </header>

            <div className="flex">
                {/* TODO: Add Sidebar component */}
                <aside className="hidden w-64 lg:block">
                    {/* Sidebar content */}
                </aside>

                <main className="flex-1 px-4 py-6">
                    <div className="mx-auto max-w-4xl">
                        {children}
                    </div>
                </main>
            </div>

            {/* TODO: Add MobileNav component */}
        </div>
    );
}
