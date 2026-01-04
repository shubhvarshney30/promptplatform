"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const aiTools = [
    { id: "chatgpt", label: "ChatGPT", icon: "💬" },
    { id: "midjourney", label: "Midjourney", icon: "🎨" },
    { id: "dalle", label: "DALL-E", icon: "🖼️" },
    { id: "stable-diffusion", label: "Stable Diffusion", icon: "🌊" },
    { id: "claude", label: "Claude", icon: "🤖" },
    { id: "leonardo", label: "Leonardo AI", icon: "🦁" },
    { id: "runway", label: "Runway", icon: "🎬" },
    { id: "elevenlabs", label: "ElevenLabs", icon: "🎙️" },
    { id: "other", label: "Other", icon: "✨" },
];

export default function ToolsPage() {
    const router = useRouter();
    const [selected, setSelected] = useState<string[]>([]);
    const [isCreator, setIsCreator] = useState(false);

    const toggleTool = (id: string) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const handleFinish = () => {
        // TODO: Save AI tools and creator status to database
        router.push("/feed");
    };

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            {/* Progress Indicator */}
            <div className="mb-8 flex justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
            </div>

            {/* Content */}
            <h1 className="text-center text-xl font-bold text-gray-900 dark:text-white">
                Which AI tools do you use?
            </h1>
            <p className="mt-2 text-center text-sm text-gray-500">
                Select all that apply
            </p>

            {/* Tools Grid */}
            <div className="my-6 grid grid-cols-3 gap-3">
                {aiTools.map((tool) => (
                    <button
                        key={tool.id}
                        onClick={() => toggleTool(tool.id)}
                        className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${selected.includes(tool.id)
                                ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                                : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                            }`}
                    >
                        <span className="text-2xl">{tool.icon}</span>
                        <span className="text-xs font-medium">{tool.label}</span>
                    </button>
                ))}
            </div>

            {/* Creator Option */}
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                <input
                    type="checkbox"
                    checked={isCreator}
                    onChange={(e) => setIsCreator(e.target.checked)}
                    className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                        I'm a creator
                    </p>
                    <p className="text-sm text-gray-500">
                        I want to share my prompts with the community
                    </p>
                </div>
            </label>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
                <button
                    onClick={() => router.back()}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    Back
                </button>
                <button
                    onClick={handleFinish}
                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
                >
                    Finish & Explore 🚀
                </button>
            </div>
        </div>
    );
}
