import { ReactNode } from "react";
import Link from "next/link";

interface AuthLayoutProps {
    children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4">
            {/* Background Glow Effects */}
            <div className="pointer-events-none absolute left-1/4 top-1/4 h-[400px] w-[400px]">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.15)_0%,transparent_70%)]" />
            </div>
            <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-[500px] w-[500px]">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(13,199,197,0.12)_0%,transparent_70%)]" />
            </div>

            {/* Logo */}
            <Link href="/" className="absolute left-6 top-6 lg:left-10 lg:top-8">
                <span className="text-xl font-semibold tracking-tight text-white">PromptsAi</span>
            </Link>

            {/* Content */}
            <div className="relative z-10 w-full max-w-md">
                {children}
            </div>

            {/* Footer Link */}
            <div className="absolute bottom-6 text-center text-sm text-gray-600">
                <Link href="/" className="transition-colors hover:text-gray-400">
                    ← Back to home
                </Link>
            </div>
        </div>
    );
}
