import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Trending - PromptGo",
    description: "Discover trending AI prompts and content",
};

export default function TrendingPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    🔥 Trending
                </h1>
                <div className="flex gap-2">
                    <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800">
                        <option>Last 24 hours</option>
                        <option>Last 7 days</option>
                        <option>Last 30 days</option>
                    </select>
                </div>
            </div>

            {/* TODO: Add FeedContainer with trending posts */}
            <div className="space-y-4">
                <p className="text-center text-gray-500 dark:text-gray-400">
                    Trending posts will be loaded here
                </p>
            </div>
        </div>
    );
}
