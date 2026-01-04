import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Search - PromptGo",
    description: "Search for AI prompts and creators",
};

interface SearchPageProps {
    searchParams: { q?: string; type?: string };
}

export default function SearchPage({ searchParams }: SearchPageProps) {
    const query = searchParams.q || "";
    const type = searchParams.type || "all";

    return (
        <div className="space-y-6">
            {/* Search Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {query ? `Results for "${query}"` : "Search"}
                </h1>
            </div>

            {/* Search Tabs */}
            <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
                {["all", "posts", "users", "tags"].map((tab) => (
                    <button
                        key={tab}
                        className={`px-4 py-2 text-sm font-medium capitalize ${type === tab
                                ? "border-b-2 border-indigo-600 text-indigo-600"
                                : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800">
                    <option>All Categories</option>
                </select>
                <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800">
                    <option>All AI Tools</option>
                </select>
                <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800">
                    <option>Relevance</option>
                    <option>Most Recent</option>
                    <option>Most Liked</option>
                </select>
            </div>

            {/* TODO: Add SearchResults component */}
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                {query ? "Search results will appear here" : "Enter a search query to get started"}
            </div>
        </div>
    );
}
