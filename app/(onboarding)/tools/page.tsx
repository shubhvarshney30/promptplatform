"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Compact SVG Icons
const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3 w-3">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
);

const ArrowLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
);

const aiTools = [
    { id: "chatgpt", label: "ChatGPT" },
    { id: "midjourney", label: "Midjourney" },
    { id: "dalle", label: "DALL-E" },
    { id: "stable-diffusion", label: "SD" },
    { id: "claude", label: "Claude" },
    { id: "leonardo", label: "Leonardo" },
    { id: "runway", label: "Runway" },
    { id: "firefly", label: "Firefly" },
    { id: "copilot", label: "Copilot" },
];

export default function ToolsPage() {
    const router = useRouter();
    const [selected, setSelected] = useState<string[]>([]);
    const [isCreator, setIsCreator] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toggleTool = (id: string) => {
        if (selected.includes(id)) {
            setSelected(selected.filter((t) => t !== id));
        } else {
            setSelected([...selected, id]);
        }
    };

    const handleComplete = async () => {
        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 400));
        router.push("/feed");
    };

    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            {/* Progress */}
            <div className="mb-6 flex items-center justify-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-black">
                    <CheckIcon />
                </div>
                <div className="h-px w-6 bg-[#A7F175]" />
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-black">
                    <CheckIcon />
                </div>
                <div className="h-px w-6 bg-[#A7F175]" />
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-xs font-bold text-black">3</div>
            </div>

            {/* Header */}
            <div className="mb-4 text-center">
                <h1 className="text-2xl font-bold text-white">Your AI tools</h1>
                <p className="mt-1 text-sm text-gray-500">Select the tools you use or want to explore</p>
            </div>

            {/* Tools Grid */}
            <div className="mb-4 grid grid-cols-3 gap-2">
                {aiTools.map((tool) => {
                    const isSelected = selected.includes(tool.id);
                    return (
                        <button
                            key={tool.id}
                            onClick={() => toggleTool(tool.id)}
                            className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition-all ${isSelected
                                    ? "border-[#0DC7C5]/50 bg-[#0DC7C5]/10 text-[#0DC7C5]"
                                    : "border-white/5 bg-white/[0.02] text-gray-400 hover:bg-white/[0.04]"
                                }`}
                        >
                            {tool.label}
                        </button>
                    );
                })}
            </div>

            {/* Creator Toggle */}
            <button
                onClick={() => setIsCreator(!isCreator)}
                className={`mb-6 flex w-full items-center justify-between rounded-xl border p-4 transition-all ${isCreator
                        ? "border-[#A7F175]/50 bg-[#A7F175]/10"
                        : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                    }`}
            >
                <div className="text-left">
                    <p className={`text-sm font-medium ${isCreator ? "text-[#A7F175]" : "text-white"}`}>
                        I&apos;m a creator
                    </p>
                    <p className="text-xs text-gray-500">I want to share prompts</p>
                </div>
                <div className={`flex h-6 w-10 items-center rounded-full p-0.5 transition-colors ${isCreator ? "bg-[#A7F175]" : "bg-white/10"}`}>
                    <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${isCreator ? "translate-x-4" : ""}`} />
                </div>
            </button>

            {/* Navigation */}
            <div className="flex items-center justify-between">
                <Link href="/interests" className="flex items-center gap-1 text-sm text-gray-500 hover:text-white">
                    <ArrowLeftIcon /> Back
                </Link>
                <button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-black transition-all hover:bg-[#A7F175] disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                    ) : (
                        <>Start exploring <ArrowRightIcon /></>
                    )}
                </button>
            </div>
        </div>
    );
}
