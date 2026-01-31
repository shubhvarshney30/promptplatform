import { ReactNode } from "react";
import Link from "next/link";

interface OnboardingLayoutProps {
    children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
    return (
        <div className="relative flex min-h-screen flex-col bg-black">
            {/* Background Glow Effects */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-[#A7F175]/5 blur-[150px]" />
                <div className="absolute right-1/4 top-1/3 h-[500px] w-[500px] rounded-full bg-[#0DC7C5]/5 blur-[150px]" />
                <div className="absolute bottom-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-purple-500/5 blur-[150px]" />
            </div>

            {/* Header - Fixed */}
            <header className="relative z-20 px-6 py-6 lg:px-10">
                <div className="mx-auto flex max-w-6xl items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <img src="/withoutbgLogoEdited.png" alt="PromptsAi" className="h-8 w-8" />
                        <span className="text-xl font-semibold text-white">PromptsAi</span>
                    </Link>
                    <Link
                        href="/feed"
                        className="text-sm text-gray-500 transition-colors hover:text-white"
                    >
                        Skip for now
                    </Link>
                </div>
            </header>

            {/* Main Content - Centered */}
            <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-12">
                <div className="w-full max-w-2xl">
                    {children}
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 px-6 py-6 lg:px-10">
                <div className="mx-auto max-w-6xl text-center">
                    <p className="text-xs text-gray-600">
                        By continuing, you agree to our{" "}
                        <Link href="/terms" className="text-gray-500 hover:text-white">Terms</Link>
                        {" "}and{" "}
                        <Link href="/privacy" className="text-gray-500 hover:text-white">Privacy Policy</Link>
                    </p>
                </div>
            </footer>
        </div>
    );
}
