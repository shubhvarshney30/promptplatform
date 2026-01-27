import { ReactNode } from "react";
import Link from "next/link";

interface OnboardingLayoutProps {
    children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-12">
            {/* Background Glow Effects */}
            <div className="pointer-events-none absolute left-0 top-0 h-full w-[300px] bg-[radial-gradient(ellipse_at_left_center,rgba(139,92,246,0.08)_0%,transparent_70%)]" />
            <div className="pointer-events-none absolute right-0 top-0 h-full w-[300px] bg-[radial-gradient(ellipse_at_right_center,rgba(13,199,197,0.08)_0%,transparent_70%)]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(167,241,117,0.06)_0%,transparent_70%)]" />
            </div>

            {/* Logo */}
            <div className="relative z-10 mb-12 text-center">
                <Link href="/">
                    <h1 className="heading-display text-3xl text-white md:text-4xl">PromptsAi</h1>
                </Link>
                <p className="mt-2 text-sm text-gray-500">Your creative journey starts here</p>
            </div>

            {/* Content */}
            <div className="relative z-10 w-full max-w-lg">
                {children}
            </div>

            {/* Skip Link */}
            <div className="relative z-10 mt-8">
                <Link
                    href="/feed"
                    className="text-sm text-gray-600 transition-colors hover:text-gray-400"
                >
                    Skip for now →
                </Link>
            </div>
        </div>
    );
}
