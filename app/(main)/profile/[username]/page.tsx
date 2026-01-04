import { Metadata } from "next";
import { notFound } from "next/navigation";

interface ProfilePageProps {
    params: { username: string };
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
    return {
        title: `@${params.username} - PromptGo`,
        description: `View @${params.username}'s AI prompts and creations`,
    };
}

export default function ProfilePage({ params }: ProfilePageProps) {
    const { username } = params;

    // TODO: Fetch user data
    // if (!user) notFound();

    return (
        <div className="space-y-6">
            {/* Profile Header */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    {/* Avatar */}
                    <div className="h-24 w-24 shrink-0 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400" />

                    {/* Info */}
                    <div className="flex-1 text-center sm:text-left">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            @{username}
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            AI artist exploring the boundaries of creativity with Midjourney and DALL-E
                        </p>

                        {/* Stats */}
                        <div className="mt-4 flex justify-center gap-6 sm:justify-start">
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900 dark:text-white">42</p>
                                <p className="text-sm text-gray-500">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900 dark:text-white">1.2K</p>
                                <p className="text-sm text-gray-500">Followers</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900 dark:text-white">89</p>
                                <p className="text-sm text-gray-500">Following</p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                        <button className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700">
                            Follow
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 dark:border-gray-800">
                <button className="border-b-2 border-indigo-600 px-4 py-2 font-medium text-indigo-600">
                    Posts
                </button>
                <button className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400">
                    Saved
                </button>
                <button className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400">
                    Liked
                </button>
            </div>

            {/* Posts Grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                        key={i}
                        className="aspect-square cursor-pointer overflow-hidden rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 transition-transform hover:scale-[1.02] dark:from-indigo-900 dark:to-purple-900"
                    >
                        {/* TODO: Add post thumbnail */}
                    </div>
                ))}
            </div>
        </div>
    );
}
