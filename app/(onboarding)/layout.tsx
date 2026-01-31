import { ReactNode } from "react";
import Link from "next/link";

interface OnboardingLayoutProps {
    children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
    return (
        <div className="relative flex h-screen flex-col overflow-hidden bg-black">
            {/* Background Glow Effects */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute left-1/4 top-0 h-[400px] w-[400px] rounded-full bg-[#A7F175]/5 blur-[120px]" />
                <div className="absolute right-1/4 top-1/3 h-[350px] w-[350px] rounded-full bg-[#0DC7C5]/5 blur-[120px]" />
            </div>

            {/* Header */}
            <header className="relative z-20 flex-shrink-0 px-6 py-4">
                <div className="mx-auto flex max-w-4xl items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <img src="/withoutbgLogoEdited.png" alt="PromptsAi" className="h-7 w-7" />
                        <span className="text-lg font-semibold text-white">PromptsAi</span>
                    </Link>
                    <Link
                        href="/feed"
                        className="text-sm text-gray-500 transition-colors hover:text-white"
                    >
                        Skip
                    </Link>
                </div>
            </header>

            {/* Main Content - Vertically Centered */}
            <main className="relative z-10 flex flex-1 items-center justify-center overflow-hidden px-6 py-4">
                <div className="w-full max-w-xl">
                    {children}
                </div>
            </main>
        </div>
    );
}
