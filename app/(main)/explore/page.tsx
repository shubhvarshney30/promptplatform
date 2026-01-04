import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Explore - PromptGo",
    description: "Explore AI prompts by category",
};

const categories = [
    { name: "AI Art & Illustration", icon: "🎨", count: 1234 },
    { name: "Photography & Realism", icon: "📷", count: 856 },
    { name: "Character Design", icon: "👤", count: 643 },
    { name: "Product Design", icon: "📦", count: 421 },
    { name: "Marketing & Copywriting", icon: "📝", count: 567 },
    { name: "Code Generation", icon: "💻", count: 892 },
];

export default function ExplorePage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Explore
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Discover prompts by category
                </p>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => (
                    <div
                        key={category.name}
                        className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-6 transition-all hover:border-indigo-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                    >
                        <span className="text-3xl">{category.icon}</span>
                        <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
                            {category.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {category.count.toLocaleString()} prompts
                        </p>
                    </div>
                ))}
            </div>

            {/* Popular Tags */}
            <div>
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Popular Tags
                </h2>
                <div className="flex flex-wrap gap-2">
                    {["fantasy", "portrait", "landscape", "cyberpunk", "anime", "realistic", "abstract"].map((tag) => (
                        <span
                            key={tag}
                            className="cursor-pointer rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-indigo-100 hover:text-indigo-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
