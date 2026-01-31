"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// SVG Icons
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

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
    </svg>
);

// AI Tool icons
const ChatGPTIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
);

const MidjourneyIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8zm-2-13v10l7-5-7-5z" />
    </svg>
);

const DalleIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M4 5h16v14H4V5zm2 2v10h12V7H6zm2 2h8v2H8V9zm0 4h4v2H8v-2z" />
    </svg>
);

const StableDiffusionIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
);

const ClaudeIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" />
    </svg>
);

const LeonardoIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
);

const RunwayIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm3 3h6v2H9V9zm0 4h6v2H9v-2z" />
    </svg>
);

const FireflyIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const CopilotIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
);

const aiTools = [
    { id: "chatgpt", label: "ChatGPT", Icon: ChatGPTIcon },
    { id: "midjourney", label: "Midjourney", Icon: MidjourneyIcon },
    { id: "dalle", label: "DALL-E", Icon: DalleIcon },
    { id: "stable-diffusion", label: "Stable Diffusion", Icon: StableDiffusionIcon },
    { id: "claude", label: "Claude", Icon: ClaudeIcon },
    { id: "leonardo", label: "Leonardo AI", Icon: LeonardoIcon },
    { id: "runway", label: "Runway", Icon: RunwayIcon },
    { id: "firefly", label: "Adobe Firefly", Icon: FireflyIcon },
    { id: "copilot", label: "GitHub Copilot", Icon: CopilotIcon },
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
        // TODO: Save preferences to backend
        await new Promise((resolve) => setTimeout(resolve, 500));
        router.push("/feed");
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
                            <CheckIcon />
                        </div>
                        <span className="hidden text-sm font-medium text-[#A7F175] sm:block">Interests</span>
                    </div>
                    <div className="h-px w-8 bg-[#A7F175]" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A7F175] text-sm font-semibold text-black">
                            3
                        </div>
                        <span className="hidden text-sm font-medium text-white sm:block">Tools</span>
                    </div>
                </div>

                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white md:text-4xl">
                        Your favorite tools
                    </h1>
                    <p className="mt-3 text-gray-400">
                        Select the AI tools you use or want to explore
                    </p>
                </div>

                {/* Tools Grid */}
                <div className="grid grid-cols-3 gap-4">
                    {aiTools.map((tool) => {
                        const isSelected = selected.includes(tool.id);
                        return (
                            <button
                                key={tool.id}
                                onClick={() => toggleTool(tool.id)}
                                className={`group flex cursor-pointer flex-col items-center gap-3 rounded-2xl border p-5 text-center transition-all duration-200 ${isSelected
                                        ? "border-[#0DC7C5]/50 bg-[#0DC7C5]/10"
                                        : "border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                                    }`}
                            >
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${isSelected ? "bg-[#0DC7C5]/20 text-[#0DC7C5]" : "bg-white/5 text-gray-400"
                                    }`}>
                                    <tool.Icon />
                                </div>
                                <span className={`text-xs font-medium transition-colors ${isSelected ? "text-[#0DC7C5]" : "text-gray-300"
                                    }`}>
                                    {tool.label}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Creator Toggle */}
                <div className="mt-8">
                    <button
                        onClick={() => setIsCreator(!isCreator)}
                        className={`flex w-full items-center justify-between rounded-2xl border p-6 transition-all duration-200 ${isCreator
                                ? "border-[#A7F175]/50 bg-[#A7F175]/10"
                                : "border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                            }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${isCreator ? "bg-[#A7F175]/20 text-[#A7F175]" : "bg-white/5 text-gray-400"
                                }`}>
                                <SparklesIcon />
                            </div>
                            <div className="text-left">
                                <p className={`font-medium transition-colors ${isCreator ? "text-[#A7F175]" : "text-white"
                                    }`}>
                                    I&apos;m a creator
                                </p>
                                <p className="text-sm text-gray-500">
                                    I want to share my prompts with others
                                </p>
                            </div>
                        </div>
                        {/* Toggle */}
                        <div className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${isCreator ? "bg-[#A7F175]" : "bg-white/10"
                            }`}>
                            <div className={`h-5 w-5 rounded-full bg-white shadow-md transition-transform ${isCreator ? "translate-x-5" : ""
                                }`} />
                        </div>
                    </button>
                </div>

                {/* Navigation */}
                <div className="mt-10 flex items-center justify-between">
                    <Link
                        href="/interests"
                        className="flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-white"
                    >
                        <ArrowLeftIcon />
                        Back
                    </Link>
                    <button
                        onClick={handleComplete}
                        disabled={isSubmitting}
                        className="flex items-center gap-2 rounded-xl bg-white px-8 py-3 text-base font-medium text-black transition-all hover:bg-[#A7F175] disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                                Setting up...
                            </>
                        ) : (
                            <>
                                Start exploring
                                <ArrowRightIcon />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
