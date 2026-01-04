"use client";

import { useState } from "react";

interface PromptDisplayProps {
    prompt: string;
    negativePrompt?: string;
    aiTool: string;
    modelVersion?: string;
    onEnhance?: () => void;
}

export function PromptDisplay({
    prompt,
    negativePrompt,
    aiTool,
    modelVersion,
    onEnhance,
}: PromptDisplayProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(prompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                📝 The Prompt
            </h2>

            {/* Main Prompt */}
            <div className="rounded-lg bg-white p-4 font-mono text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                <p className="whitespace-pre-wrap">{prompt}</p>
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    onClick={handleCopy}
                    className="rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                >
                    {copied ? "✓ Copied!" : "📋 Copy"}
                </button>
                <button
                    onClick={onEnhance}
                    className="rounded-lg bg-indigo-100 px-4 py-2 text-sm text-indigo-700 transition-colors hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300"
                >
                    ✨ Enhance with AI
                </button>
            </div>

            {/* Negative Prompt */}
            {negativePrompt && (
                <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Negative Prompt:
                    </p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {negativePrompt}
                    </p>
                </div>
            )}

            {/* Metadata */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span>🤖 {aiTool}{modelVersion ? ` ${modelVersion}` : ""}</span>
            </div>
        </div>
    );
}
