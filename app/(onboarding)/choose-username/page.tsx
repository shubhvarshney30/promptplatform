"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition } from "react";

// SVG Icons
const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-8 w-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const XCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
);

export default function ChooseUsernamePage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [error, setError] = useState("");
    const [checking, setChecking] = useState(false);
    const [available, setAvailable] = useState<boolean | null>(null);
    const [isPending, startTransition] = useTransition();

    // Check username availability with debounce
    useEffect(() => {
        if (!username || username.length < 3) {
            setAvailable(null);
            return;
        }

        // Validate format
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            setError("Only letters, numbers, and underscores allowed");
            setAvailable(null);
            return;
        }

        setError("");
        setChecking(true);

        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/users/check-username?username=${encodeURIComponent(username)}`);
                const data = await res.json();

                if (data.success) {
                    setAvailable(data.data.available);
                    if (!data.data.available) {
                        setError("Username is already taken");
                    }
                }
            } catch {
                setError("Failed to check availability");
            } finally {
                setChecking(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [username]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!username || username.length < 3 || username.length > 20) {
            setError("Username must be 3-20 characters");
            return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            setError("Only letters, numbers, and underscores allowed");
            return;
        }

        if (available === false) {
            setError("Username is already taken");
            return;
        }

        startTransition(async () => {
            try {
                const res = await fetch("/api/users/set-username", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username }),
                });
                const data = await res.json();

                if (data.success) {
                    router.push("/feed");
                    router.refresh();
                } else {
                    setError(data.error?.message || "Failed to set username");
                }
            } catch {
                setError("Something went wrong. Please try again.");
            }
        });
    };

    return (
        <div className="animate-fade-in-up">
            {/* Card */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-10 md:p-12">
                {/* Icon */}
                <div className="mb-8 flex justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                        <UserIcon />
                    </div>
                </div>

                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white md:text-4xl">
                        Choose your username
                    </h1>
                    <p className="mt-3 text-gray-400">
                        This is how others will find and recognize you
                    </p>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                        <XCircleIcon />
                        <span className="text-sm text-red-400">{error}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Username
                        </label>
                        <div className="relative">
                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg text-gray-500">@</span>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                                placeholder="yourname"
                                className={`w-full rounded-xl border bg-white/5 py-4 pl-10 pr-14 text-lg text-white placeholder-gray-600 transition-all focus:outline-none focus:ring-2 ${available === true
                                        ? "border-green-500/50 focus:border-green-500 focus:ring-green-500/30"
                                        : available === false
                                            ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/30"
                                            : "border-white/10 focus:border-[#A7F175]/50 focus:ring-[#A7F175]/30"
                                    }`}
                                minLength={3}
                                maxLength={20}
                                required
                                disabled={isPending}
                                autoFocus
                            />
                            {/* Status indicator */}
                            <div className="absolute right-5 top-1/2 -translate-y-1/2">
                                {checking ? (
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                                ) : available === true ? (
                                    <span className="text-green-400"><CheckCircleIcon /></span>
                                ) : available === false ? (
                                    <span className="text-red-400"><XCircleIcon /></span>
                                ) : null}
                            </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">
                            3-20 characters, letters, numbers, underscores only
                        </p>
                    </div>

                    {/* Preview */}
                    {username.length >= 3 && available && (
                        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-5">
                            <p className="mb-2 text-sm text-gray-500">Your profile will be at:</p>
                            <p className="font-mono text-[#A7F175]">
                                promptsai.com/@{username}
                            </p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isPending || !available || username.length < 3}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-base font-medium text-black transition-all hover:bg-[#A7F175] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isPending ? (
                            <>
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                                Setting up...
                            </>
                        ) : (
                            <>
                                Continue
                                <ArrowRightIcon />
                            </>
                        )}
                    </button>
                </form>

                {/* Note */}
                <p className="mt-6 text-center text-sm text-gray-600">
                    You can change your username later in settings
                </p>
            </div>
        </div>
    );
}
