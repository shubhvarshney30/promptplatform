import Link from "next/link";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
            <div className="text-center">
                <h1 className="text-8xl font-bold text-indigo-600">404</h1>
                <h2 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
                    Page not found
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <Link
                        href="/"
                        className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700"
                    >
                        Go home
                    </Link>
                    <Link
                        href="/explore"
                        className="rounded-lg border border-gray-300 px-6 py-2 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                        Explore
                    </Link>
                </div>
            </div>
        </div>
    );
}
