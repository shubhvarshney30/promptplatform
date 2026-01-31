"use client";

import Link from "next/link";
import { useState } from "react";

// SVG Icons for interests
const PaletteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />
    </svg>
);

const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
    </svg>
);

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);

const CubeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
    </svg>
);

const PencilIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
);

const CodeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
    </svg>
);

const MusicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
    </svg>
);

const FilmIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
    </svg>
);

const BuildingIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
);

const ArrowLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
);

const interests = [
    { id: "ai-art", label: "AI Art & Illustration", Icon: PaletteIcon },
    { id: "photography", label: "Photography & Realism", Icon: CameraIcon },
    { id: "character", label: "Character Design", Icon: UserIcon },
    { id: "product", label: "Product Design", Icon: CubeIcon },
    { id: "marketing", label: "Marketing & Copywriting", Icon: PencilIcon },
    { id: "code", label: "Code Generation", Icon: CodeIcon },
    { id: "music", label: "Music & Audio", Icon: MusicIcon },
    { id: "video", label: "Video & Animation", Icon: FilmIcon },
    { id: "3d", label: "3D & Architecture", Icon: BuildingIcon },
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
        <div className="animate-fade-in-up">
            {/* Card */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-10 md:p-12">
                {/* Progress Steps */}
                <div className="mb-10 flex items-center justify-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A7F175] text-sm font-semibold text-black">
                            <CheckIcon />
                        </div>
                        <span className="hidden text-sm font-medium text-[#A7F175] sm:block">Welcome</span>
                    </div>
                    <div className="h-px w-8 bg-[#A7F175]" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A7F175] text-sm font-semibold text-black">
                            2
                        </div>
                        <span className="hidden text-sm font-medium text-white sm:block">Interests</span>
                    </div>
                    <div className="h-px w-8 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-medium text-gray-500">
                            3
                        </div>
                        <span className="hidden text-sm text-gray-500 sm:block">Tools</span>
                    </div>
                </div>

                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white md:text-4xl">
                        What inspires you?
                    </h1>
                    <p className="mt-3 text-gray-400">
                        Select up to 5 categories that interest you
                    </p>
                </div>

                {/* Selection Counter */}
                <div className="mb-6 flex items-center justify-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
                        <span className={`font-medium ${selected.length > 0 ? "text-[#A7F175]" : "text-gray-500"}`}>
                            {selected.length}
                        </span>
                        <span className="text-gray-500">/</span>
                        <span className="text-gray-500">5 selected</span>
                    </div>
                </div>

                {/* Interests Grid */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {interests.map((interest) => {
                        const isSelected = selected.includes(interest.id);
                        return (
                            <button
                                key={interest.id}
                                onClick={() => toggleInterest(interest.id)}
                                className={`group relative flex cursor-pointer flex-col items-center gap-3 rounded-2xl border p-6 text-center transition-all duration-200 ${isSelected
                                        ? "border-[#A7F175]/50 bg-[#A7F175]/10"
                                        : "border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                                    }`}
                            >
                                {/* Icon */}
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${isSelected ? "bg-[#A7F175]/20 text-[#A7F175]" : "bg-white/5 text-gray-400"
                                    }`}>
                                    <interest.Icon />
                                </div>

                                {/* Label */}
                                <span className={`text-sm font-medium transition-colors ${isSelected ? "text-[#A7F175]" : "text-gray-300"
                                    }`}>
                                    {interest.label}
                                </span>

                                {/* Check indicator */}
                                {isSelected && (
                                    <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#A7F175] text-black">
                                        <CheckIcon />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Navigation */}
                <div className="mt-10 flex items-center justify-between">
                    <Link
                        href="/welcome"
                        className="flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-white"
                    >
                        <ArrowLeftIcon />
                        Back
                    </Link>
                    <Link
                        href="/tools"
                        className={`flex items-center gap-2 rounded-xl px-8 py-3 text-base font-medium transition-all ${selected.length > 0
                                ? "bg-white text-black hover:bg-[#A7F175]"
                                : "cursor-not-allowed bg-white/10 text-gray-500"
                            }`}
                    >
                        Continue
                        <ArrowRightIcon />
                    </Link>
                </div>
            </div>
        </div>
    );
}
