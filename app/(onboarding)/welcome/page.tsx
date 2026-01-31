"use client";

import Link from "next/link";

// SVG Icons
const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-8 w-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
);

const PaletteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />
    </svg>
);

const CpuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5M4.5 15.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z" />
    </svg>
);

const UsersIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
);

const features = [
    {
        icon: PaletteIcon,
        title: "Discover prompts tailored to your interests",
        color: "from-[#A7F175] to-[#7CC94D]",
    },
    {
        icon: CpuIcon,
        title: "Get recommendations based on your favorite AI tools",
        color: "from-[#0DC7C5] to-[#0A9E9C]",
    },
    {
        icon: UsersIcon,
        title: "Connect with creators who share your style",
        color: "from-purple-500 to-purple-600",
    },
];

export default function WelcomePage() {
    return (
        <div className="animate-fade-in-up">
            {/* Card */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-10 md:p-12">
                {/* Progress Steps */}
                <div className="mb-10 flex items-center justify-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A7F175] text-sm font-semibold text-black">
                            1
                        </div>
                        <span className="hidden text-sm font-medium text-white sm:block">Welcome</span>
                    </div>
                    <div className="h-px w-8 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-medium text-gray-500">
                            2
                        </div>
                        <span className="hidden text-sm text-gray-500 sm:block">Interests</span>
                    </div>
                    <div className="h-px w-8 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-medium text-gray-500">
                            3
                        </div>
                        <span className="hidden text-sm text-gray-500 sm:block">Tools</span>
                    </div>
                </div>

                {/* Icon */}
                <div className="mb-6 flex justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A7F175] to-[#0DC7C5] text-black">
                        <SparklesIcon />
                    </div>
                </div>

                {/* Content */}
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white md:text-4xl">
                        Welcome to PromptsAi
                    </h1>
                    <p className="mx-auto mt-4 max-w-md text-gray-400">
                        Let&apos;s personalize your experience. We&apos;ll ask you a few quick
                        questions to help you discover the best AI prompts.
                    </p>
                </div>

                {/* Features */}
                <div className="mt-10 space-y-4">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.04]"
                        >
                            <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} text-white`}>
                                <feature.icon />
                            </div>
                            <span className="text-base text-gray-300">{feature.title}</span>
                        </div>
                    ))}
                </div>

                {/* CTA */}
                <Link
                    href="/interests"
                    className="mt-10 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-base font-medium text-black transition-all hover:bg-[#A7F175]"
                >
                    Let&apos;s get started
                    <ArrowRightIcon />
                </Link>

                {/* Time estimate */}
                <p className="mt-4 text-center text-sm text-gray-600">
                    Takes less than 2 minutes
                </p>
            </div>
        </div>
    );
}
