"use client";

import Link from "next/link";

export default function WelcomePage() {
    return (
        <div className="glass-card p-8 text-center">
            {/* Progress */}
            <div className="mb-8 flex items-center justify-center gap-2">
                <div className="h-2 w-8 rounded-full bg-[#A7F175]" />
                <div className="h-2 w-8 rounded-full bg-white/10" />
                <div className="h-2 w-8 rounded-full bg-white/10" />
            </div>

            {/* Icon */}
            <div className="mb-6 text-6xl">✨</div>

            {/* Content */}
            <h1 className="heading-display text-3xl text-white md:text-4xl">
                Welcome to PromptsAi
            </h1>
            <p className="mt-4 text-gray-400">
                Let&apos;s personalize your experience. We&apos;ll ask you a few quick
                questions to help you discover the best AI prompts.
            </p>

            {/* Features */}
            <div className="mt-8 space-y-4 text-left">
                {[
                    { icon: "🎨", text: "Discover prompts tailored to your interests" },
                    { icon: "🤖", text: "Get recommendations based on your favorite AI tools" },
                    { icon: "🚀", text: "Connect with creators who share your style" },
                ].map((feature, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-4 rounded-xl bg-white/5 p-4"
                    >
                        <span className="text-2xl">{feature.icon}</span>
                        <span className="text-sm text-gray-300">{feature.text}</span>
                    </div>
                ))}
            </div>

            {/* CTA */}
            <Link href="/interests" className="btn-primary mt-8 w-full py-3 text-base">
                Let&apos;s get started
            </Link>

            {/* Time estimate */}
            <p className="mt-4 text-xs text-gray-600">Takes less than 2 minutes</p>
        </div>
    );
}
