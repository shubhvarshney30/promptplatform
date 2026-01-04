import Link from "next/link";

export function EmptyFeed() {
    return (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center dark:border-gray-700 dark:bg-gray-900">
            <div className="text-6xl">🎨</div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                Your feed is empty
            </h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
                Follow creators or explore trending posts to get started!
            </p>
            <div className="mt-6 flex justify-center gap-4">
                <Link
                    href="/explore"
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Explore Posts
                </Link>
                <Link
                    href="/trending"
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    View Trending
                </Link>
            </div>
        </div>
    );
}
