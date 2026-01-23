"use client";

import Link from "next/link";
import { useState } from "react";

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
];

export default function InterestsPage() {
    const [selected, setSelected] = useState<string[]>([]);

    const toggleInterest = (id: string) => {
        if (selected.includes(id)) {
            setSelected(selected.filter((i) => i !== id));
        } else if (selected.length < 5) {
            setSelected([...selected, id]);
        }
    };

    return (
        <div className="glass-card p-8">
            {/* Progress */}
            <div className="mb-8 flex items-center justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
                <div className="h-2 w-8 rounded-full bg-white/10" />
            </div>

            {/* Header */}
            <div className="mb-6 text-center">
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    What inspires you?
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                    Select up to 5 categories • {selected.length}/5 selected
                </p>
            </div>

            {/* Interests Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {interests.map((interest) => {
                    const isSelected = selected.includes(interest.id);
                    return (
                        <button
                            key={interest.id}
                            onClick={() => toggleInterest(interest.id)}
                            className={`group relative flex flex-col items-center gap-2 rounded-xl p-4 text-center transition-all ${isSelected
                                    ? "bg-[#A7F175]/10 ring-2 ring-[#A7F175]"
                                    : "bg-white/5 hover:bg-white/10"
                                }`}
                        >
                            <span className="text-2xl">{interest.icon}</span>
                            <span className={`text-xs font-medium ${isSelected ? "text-[#A7F175]" : "text-gray-400"}`}>
                                {interest.label}
                            </span>
                            {isSelected && (
                                <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#A7F175] text-xs text-black">
                                    ✓
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Navigation */}
            <div className="mt-8 flex items-center justify-between">
                <Link
                    href="/welcome"
                    className="text-sm text-gray-500 transition-colors hover:text-gray-300"
                >
                    ← Back
                </Link>
                <Link
                    href="/tools"
                    className={`btn-primary px-8 ${selected.length === 0 ? "opacity-50" : ""}`}
                >
                    Continue
                </Link>
            </div>
        </div>
    );
}
