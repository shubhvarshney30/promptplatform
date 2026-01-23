"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const aiTools = [
    { id: "chatgpt", label: "ChatGPT", icon: "💬" },
    { id: "midjourney", label: "Midjourney", icon: "🎨" },
    { id: "dalle", label: "DALL-E", icon: "🖼️" },
    { id: "stable-diffusion", label: "Stable Diffusion", icon: "🌊" },
    { id: "claude", label: "Claude", icon: "🤖" },
    { id: "leonardo", label: "Leonardo AI", icon: "🦁" },
    { id: "runway", label: "Runway", icon: "🎬" },
    { id: "firefly", label: "Adobe Firefly", icon: "🔥" },
    { id: "copilot", label: "GitHub Copilot", icon: "🧑‍💻" },
];

export default function ToolsPage() {
    const router = useRouter();
    const [selected, setSelected] = useState<string[]>([]);
    const [isCreator, setIsCreator] = useState(false);

    const toggleTool = (id: string) => {
        if (selected.includes(id)) {
            setSelected(selected.filter((t) => t !== id));
        } else {
            setSelected([...selected, id]);
        }
    };

    const handleComplete = () => {
        // TODO: Save preferences
        router.push("/feed");
    };

    return (
        <div className="glass-card p-8">
            {/* Progress */}
            <div className="mb-8 flex items-center justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
            </div>

            {/* Header */}
            <div className="mb-6 text-center">
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    Your favorite tools
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                    Select the AI tools you use or want to explore
                </p>
            </div>

            {/* Tools Grid */}
            <div className="grid grid-cols-3 gap-3">
                {aiTools.map((tool) => {
                    const isSelected = selected.includes(tool.id);
                    return (
                        <button
                            key={tool.id}
                            onClick={() => toggleTool(tool.id)}
                            className={`group flex flex-col items-center gap-2 rounded-xl p-4 text-center transition-all ${isSelected
                                    ? "bg-[#0DC7C5]/10 ring-2 ring-[#0DC7C5]"
                                    : "bg-white/5 hover:bg-white/10"
                                }`}
                        >
                            <span className="text-2xl">{tool.icon}</span>
                            <span className={`text-xs font-medium ${isSelected ? "text-[#0DC7C5]" : "text-gray-400"}`}>
                                {tool.label}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Creator Toggle */}
            <div className="mt-6">
                <button
                    onClick={() => setIsCreator(!isCreator)}
                    className={`flex w-full items-center justify-between rounded-xl p-4 transition-all ${isCreator
                            ? "bg-[#A7F175]/10 ring-2 ring-[#A7F175]"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">✨</span>
                        <div className="text-left">
                            <p className={`font-medium ${isCreator ? "text-[#A7F175]" : "text-white"}`}>
                                I&apos;m a creator
                            </p>
                            <p className="text-xs text-gray-500">
                                I want to share my prompts with others
                            </p>
                        </div>
                    </div>
                    <div
                        className={`flex h-6 w-11 items-center rounded-full p-1 transition-colors ${isCreator ? "bg-[#A7F175]" : "bg-white/20"
                            }`}
                    >
                        <div
                            className={`h-4 w-4 rounded-full bg-white transition-transform ${isCreator ? "translate-x-5" : ""
                                }`}
                        />
                    </div>
                </button>
            </div>

            {/* Navigation */}
            <div className="mt-8 flex items-center justify-between">
                <Link
                    href="/interests"
                    className="text-sm text-gray-500 transition-colors hover:text-gray-300"
                >
                    ← Back
                </Link>
                <button onClick={handleComplete} className="btn-primary px-8">
                    Start exploring
                </button>
            </div>
        </div>
    );
}
