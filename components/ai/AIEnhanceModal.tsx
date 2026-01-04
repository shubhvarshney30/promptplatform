"use client";

import { useState } from "react";

interface AIEnhanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    originalPrompt: string;
    aiTool?: string;
    category?: string;
    onUsePrompt?: (prompt: string) => void;
}

interface Message {
    role: "user" | "assistant";
    content: string;
}

const quickActions = [
    "Make it more detailed",
    "Add artistic style",
    "Make it more specific",
    "Simplify the prompt",
];

export function AIEnhanceModal({
    isOpen,
    onClose,
    originalPrompt,
    aiTool,
    category,
    onUsePrompt,
}: AIEnhanceModalProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [enhancedPrompt, setEnhancedPrompt] = useState("");
    const [remainingRequests, setRemainingRequests] = useState(10);

    if (!isOpen) return null;

    const handleSend = async (message: string) => {
        if (!message.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: message };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            // TODO: Call AI API
            // Mock response
            const mockResponse = `Here's an enhanced version of your prompt:

"${originalPrompt}, highly detailed, professional quality, cinematic lighting, 8k resolution"

This version adds more specificity about the desired quality and style.`;

            const assistantMessage: Message = { role: "assistant", content: mockResponse };
            setMessages((prev) => [...prev, assistantMessage]);
            setEnhancedPrompt(`${originalPrompt}, highly detailed, professional quality, cinematic lighting, 8k resolution`);
            setRemainingRequests((prev) => prev - 1);
        } catch (error) {
            console.error("AI enhancement failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUsePrompt = () => {
        if (enhancedPrompt) {
            onUsePrompt?.(enhancedPrompt);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative z-50 flex h-[600px] w-full max-w-lg flex-col rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
                    <h2 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                        🤖 AI Prompt Assistant
                    </h2>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-500">{remainingRequests} requests left today</span>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                </div>

                {/* Original Prompt */}
                <div className="border-b border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-500">Your prompt:</p>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-700 dark:text-gray-300">
                        "{originalPrompt}"
                    </p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4">
                    {messages.length === 0 && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            <p>Ask me to help improve your prompt!</p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                {quickActions.map((action) => (
                                    <button
                                        key={action}
                                        onClick={() => handleSend(action)}
                                        className="rounded-full border border-gray-300 px-3 py-1 text-sm hover:border-indigo-500 hover:text-indigo-600 dark:border-gray-700"
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`mb-4 ${msg.role === "user" ? "text-right" : ""}`}
                        >
                            <div
                                className={`inline-block max-w-[80%] rounded-lg px-4 py-2 ${msg.role === "user"
                                        ? "bg-indigo-600 text-white"
                                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                                    }`}
                            >
                                <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="text-sm text-gray-500">Thinking...</div>
                    )}
                </div>

                {/* Use Prompt Button */}
                {enhancedPrompt && (
                    <div className="border-t border-gray-200 p-4 dark:border-gray-800">
                        <button
                            onClick={handleUsePrompt}
                            className="w-full rounded-lg bg-green-600 py-2 font-medium text-white hover:bg-green-700"
                        >
                            ✓ Use This Prompt
                        </button>
                    </div>
                )}

                {/* Input */}
                <div className="border-t border-gray-200 p-4 dark:border-gray-800">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend(input);
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your request..."
                            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
