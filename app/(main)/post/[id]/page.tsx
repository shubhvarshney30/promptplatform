import { Metadata } from "next";
import { notFound } from "next/navigation";

interface PostPageProps {
    params: { id: string };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
    // TODO: Fetch post data for SEO
    return {
        title: `Post - PromptGo`,
        description: "View AI-generated content and prompt details",
    };
}

export default function PostPage({ params }: PostPageProps) {
    const { id } = params;

    // TODO: Fetch post data
    // if (!post) notFound();

    return (
        <div className="space-y-6">
            {/* Back Button */}
            <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                ← Back
            </button>

            {/* Post Image */}
            <div className="overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                <div className="aspect-video w-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900">
                    {/* TODO: Add post image */}
                </div>
            </div>

            {/* Author Info */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <div>
                        <p className="font-medium text-gray-900 dark:text-white">@username</p>
                        <p className="text-sm text-gray-500">Posted 2 hours ago</p>
                    </div>
                </div>
                <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    Follow
                </button>
            </div>

            {/* Title & Description */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Post Title Here
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Post description will appear here...
                </p>
            </div>

            {/* Engagement Stats */}
            <div className="flex items-center gap-6 border-y border-gray-200 py-4 dark:border-gray-800">
                <button className="flex items-center gap-2 text-gray-600 hover:text-red-500 dark:text-gray-400">
                    ❤️ <span>128</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-blue-500 dark:text-gray-400">
                    💬 <span>42</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-yellow-500 dark:text-gray-400">
                    🔖 <span>15</span>
                </button>
                <span className="text-gray-400">👁️ 1.2K views</span>
            </div>

            {/* Prompt Section */}
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
                <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                    📝 The Prompt
                </h2>
                <div className="rounded-lg bg-white p-4 font-mono text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                    {/* TODO: Display actual prompt */}
                    <p>A breathtaking sunset over snow-capped mountains, golden hour lighting, dramatic clouds, volumetric fog, 8k resolution, hyperrealistic...</p>
                </div>
                <div className="mt-4 flex gap-2">
                    <button className="rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600">
                        📋 Copy
                    </button>
                    <button className="rounded-lg bg-indigo-100 px-4 py-2 text-sm text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-300">
                        ✨ Enhance with AI
                    </button>
                </div>

                {/* Metadata */}
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>🤖 Midjourney v5.2</span>
                    <span>📁 AI Art</span>
                </div>

                {/* Tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {["fantasy", "landscape", "sunset"].map((tag) => (
                        <span
                            key={tag}
                            className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Comments Section */}
            <div className="space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                    Comments (42)
                </h2>

                {/* Comment Input */}
                <div className="flex gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <input
                        type="text"
                        placeholder="Add a comment..."
                        className="flex-1 rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800"
                    />
                </div>

                {/* TODO: Add CommentSection component */}
                <p className="py-4 text-center text-gray-500 dark:text-gray-400">
                    Comments will be loaded here
                </p>
            </div>
        </div>
    );
}
