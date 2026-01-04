import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Feed - PromptGo",
    description: "Discover AI-generated content and prompts",
};

export default function FeedPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Your Feed
                </h1>
                <div className="flex gap-2">
                    {/* Filter/Sort buttons */}
                </div>
            </div>

            {/* TODO: Add FeedContainer component */}
            <div className="space-y-4">
                <p className="text-center text-gray-500 dark:text-gray-400">
                    Feed content will be loaded here
                </p>
            </div>
        </div>
    );
}
