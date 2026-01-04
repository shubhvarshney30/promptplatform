import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Saved Posts - PromptGo",
    description: "View your saved AI prompts and creations",
};

export default function SavedPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    🔖 Saved Posts
                </h1>
                <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800">
                    <option>Most Recent</option>
                    <option>Most Liked</option>
                </select>
            </div>

            {/* TODO: Add saved posts grid */}
            <div className="py-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">
                    Your saved posts will appear here
                </p>
                <button className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    Explore Posts
                </button>
            </div>
        </div>
    );
}
