"use client";

import Link from "next/link";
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

const interests = [
    { id: "ai-art", label: "AI Art" },
    { id: "photography", label: "Photography" },
    { id: "character", label: "Characters" },
    { id: "product", label: "Product" },
    { id: "marketing", label: "Marketing" },
    { id: "code", label: "Code" },
    { id: "music", label: "Music" },
    { id: "video", label: "Video" },
    { id: "3d", label: "3D & Arch" },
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
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            {/* Progress */}
            <div className="mb-6 flex items-center justify-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-black">
                    <CheckIcon />
                </div>
                <div className="h-px w-6 bg-[#A7F175]" />
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-xs font-bold text-black">2</div>
                <div className="h-px w-6 bg-white/10" />
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs text-gray-500">3</div>
            </div>

            {/* Header */}
            <div className="mb-4 text-center">
                <h1 className="text-2xl font-bold text-white">What inspires you?</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Select up to 5 • <span className={selected.length > 0 ? "text-[#A7F175]" : ""}>{selected.length}/5</span>
                </p>
            </div>

            {/* Grid */}
            <div className="mb-6 grid grid-cols-3 gap-2">
                {interests.map((interest) => {
                    const isSelected = selected.includes(interest.id);
                    return (
                        <button
                            key={interest.id}
                            onClick={() => toggleInterest(interest.id)}
                            className={`relative cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition-all ${isSelected
                                    ? "border-[#A7F175]/50 bg-[#A7F175]/10 text-[#A7F175]"
                                    : "border-white/5 bg-white/[0.02] text-gray-400 hover:bg-white/[0.04]"
                                }`}
                        >
                            {interest.label}
                            {isSelected && (
                                <div className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#A7F175] text-black">
                                    <CheckIcon />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
                <Link href="/welcome" className="flex items-center gap-1 text-sm text-gray-500 hover:text-white">
                    <ArrowLeftIcon /> Back
                </Link>
                <Link
                    href="/tools"
                    className={`flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-medium transition-all ${selected.length > 0
                            ? "bg-white text-black hover:bg-[#A7F175]"
                            : "cursor-not-allowed bg-white/10 text-gray-500"
                        }`}
                >
                    Continue <ArrowRightIcon />
                </Link>
            </div>
        </div>
    );
}
