"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const interests = [
    { id: "ai-art", label: "AI Art & Illustration", icon: "🎨" },
    { id: "photography", label: "Photography & Realism", icon: "📷" },
    { id: "character", label: "Character Design", icon: "👤" },
    { id: "product", label: "Product Design", icon: "📦" },
    { id: "marketing", label: "Marketing & Copywriting", icon: "📝" },
    { id: "code", label: "Code Generation", icon: "💻" },
    { id: "music", label: "Music & Audio", icon: "🎵" },
    { id: "video", label: "Video & Animation", icon: "🎬" },
    { id: "3d", label: "3D & Architecture", icon: "🏛️" },
    { id: "other", label: "Other", icon: "✨" },
];

export default function InterestsPage() {
    const router = useRouter();
    const [selected, setSelected] = useState<string[]>([]);

    const toggleInterest = (id: string) => {
        setSelected((prev) =>
            prev.includes(id)
                ? prev.filter((i) => i !== id)
                : prev.length < 5
                    ? [...prev, id]
                    : prev
        );
    };

    const handleContinue = () => {
        // TODO: Save interests to database
        router.push("/tools");
    };

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            {/* Progress Indicator */}
            <div className="mb-8 flex justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
                <div className="h-2 w-8 rounded-full bg-indigo-600" />
                <div className="h-2 w-8 rounded-full bg-gray-200 dark:bg-gray-700" />
            </div>

            {/* Content */}
            <h1 className="text-center text-xl font-bold text-gray-900 dark:text-white">
                What type of AI content interests you?
            </h1>
            <p className="mt-2 text-center text-sm text-gray-500">
                Select up to 5 categories ({selected.length}/5)
            </p>

            {/* Interest Grid */}
            <div className="my-6 grid grid-cols-2 gap-3">
                {interests.map((interest) => (
                    <button
                        key={interest.id}
                        onClick={() => toggleInterest(interest.id)}
                        className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${selected.includes(interest.id)
                                ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                                : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                            }`}
                    >
                        <span className="text-xl">{interest.icon}</span>
                        <span className="text-sm font-medium">{interest.label}</span>
                    </button>
                ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <button
                    onClick={() => router.back()}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    Back
                </button>
                <button
                    onClick={handleContinue}
                    disabled={selected.length === 0}
                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Continue
                </button>
            </div>
        </div>
    );
}
