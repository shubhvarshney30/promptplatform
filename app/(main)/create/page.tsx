import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Create Post - PromptGo",
    description: "Share your AI-generated content and prompts",
};

export default function CreatePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Create a New Post
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Share your AI-generated content with the community
                </p>
            </div>

            {/* TODO: Add CreatePostForm component */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <form className="space-y-6">
                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Image *
                        </label>
                        <div className="mt-2 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-12 dark:border-gray-700">
                            <div className="text-center">
                                <p className="text-gray-500 dark:text-gray-400">
                                    Drag and drop or click to upload
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    JPG, PNG, WebP up to 10MB
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Title *
                        </label>
                        <input
                            type="text"
                            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800"
                            placeholder="Give your creation a title..."
                            maxLength={200}
                        />
                    </div>

                    {/* Prompt */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Prompt *
                        </label>
                        <textarea
                            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800"
                            rows={4}
                            placeholder="Share the prompt you used..."
                            maxLength={5000}
                        />
                        <div className="mt-2 flex justify-between text-xs text-gray-500">
                            <button type="button" className="text-indigo-600 hover:underline">
                                ✨ Enhance with AI
                            </button>
                            <span>0/5000</span>
                        </div>
                    </div>

                    {/* AI Tool & Category */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                AI Tool *
                            </label>
                            <select className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800">
                                <option value="">Select AI tool</option>
                                <option>Midjourney</option>
                                <option>DALL-E</option>
                                <option>Stable Diffusion</option>
                                <option>ChatGPT</option>
                                <option>Claude</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Category *
                            </label>
                            <select className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800">
                                <option value="">Select category</option>
                                <option>AI Art & Illustration</option>
                                <option>Photography & Realism</option>
                                <option>Character Design</option>
                            </select>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-4">
                        <button
                            type="button"
                            className="rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                        >
                            Save Draft
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700"
                        >
                            Publish
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
