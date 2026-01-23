"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4">
            {/* Glow Effects */}
            <div className="pointer-events-none absolute left-1/4 top-1/3 h-[400px] w-[400px]">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.1)_0%,transparent_70%)]" />
            </div>

            <div className="relative z-10 text-center">
                <div className="text-6xl">⚠️</div>
                <h1 className="heading-display mt-6 text-3xl text-white md:text-4xl">
                    Something went wrong
                </h1>
                <p className="mt-4 max-w-md text-gray-500">
                    We encountered an unexpected error. Please try again or contact support
                    if the problem persists.
                </p>
                <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                    <button onClick={reset} className="btn-primary px-8">
                        Try again
                    </button>
                    <Link href="/" className="btn-secondary">
                        Go home
                    </Link>
                </div>
            </div>
        </div>
    );
}
