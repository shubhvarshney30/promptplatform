import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Welcome to PromptGo",
    description: "Get started with your personalized AI prompt experience",
};

export default function WelcomePage() {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xl dark:border-gray-800 dark:bg-gray-900">
            {/* Progress Indicator */}
            <div className="mb-8 flex justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
                <div className="h-2 w-8 rounded-full bg-gray-200 dark:bg-gray-700" />
                <div className="h-2 w-8 rounded-full bg-gray-200 dark:bg-gray-700" />
            </div>

            {/* Welcome Icon */}
            <div className="mb-6 text-6xl">🎨</div>

            {/* Content */}
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome to PromptGo!
            </h1>
            <p className="mx-auto mt-4 max-w-sm text-gray-600 dark:text-gray-400">
                Discover amazing AI-generated content, learn from expert prompts, and join our creative community.
            </p>

            {/* Features Preview */}
            <div className="my-8 grid grid-cols-3 gap-4 text-center">
                <div>
                    <div className="text-2xl">🔍</div>
                    <p className="mt-2 text-sm text-gray-500">Discover</p>
                </div>
                <div>
                    <div className="text-2xl">📝</div>
                    <p className="mt-2 text-sm text-gray-500">Learn</p>
                </div>
                <div>
                    <div className="text-2xl">🚀</div>
                    <p className="mt-2 text-sm text-gray-500">Create</p>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
                <Link
                    href="/interests"
                    className="block w-full rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
                >
                    Let's personalize your feed →
                </Link>
                <Link
                    href="/feed"
                    className="block text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
                >
                    Skip for now
                </Link>
            </div>
        </div>
    );
}
