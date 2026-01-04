"use client";

import Link from "next/link";

export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-red-500">Oops!</h1>
                <h2 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
                    Something went wrong
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    {error.message || "An unexpected error occurred"}
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <button
                        onClick={reset}
                        className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700"
                    >
                        Try again
                    </button>
                    <Link
                        href="/"
                        className="rounded-lg border border-gray-300 px-6 py-2 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                        Go home
                    </Link>
                </div>
            </div>
        </div>
    );
}
