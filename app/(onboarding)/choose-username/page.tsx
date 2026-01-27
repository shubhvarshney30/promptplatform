"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition } from "react";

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
                    // Redirect to feed after successful username setup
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
        <div className="glass-card p-8 max-w-md mx-auto">
            {/* Header */}
            <div className="mb-8 text-center">
                <div className="text-5xl mb-4">👤</div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">
                    Choose your username
                </h1>
                <p className="mt-2 text-gray-500">
                    This is how others will find and recognize you
                </p>
            </div>

            {/* Error Display */}
            {error && (
                <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Username
                    </label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                            placeholder="yourname"
                            className={`w-full rounded-xl border bg-white/5 pl-8 pr-12 py-3 text-white placeholder-gray-600 transition-colors focus:outline-none focus:ring-1 ${available === true
                                ? "border-green-500/50 focus:border-green-500 focus:ring-green-500/50"
                                : available === false
                                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/50"
                                    : "border-white/10 focus:border-[#A7F175]/50 focus:ring-[#A7F175]/50"
                                }`}
                            minLength={3}
                            maxLength={20}
                            required
                            disabled={isPending}
                            autoFocus
                        />
                        {/* Status indicator */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            {checking ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                            ) : available === true ? (
                                <span className="text-green-400">✓</span>
                            ) : available === false ? (
                                <span className="text-red-400">✕</span>
                            ) : null}
                        </div>
                    </div>
                    <p className="mt-1.5 text-xs text-gray-600">
                        3-20 characters, letters, numbers, underscores only
                    </p>
                </div>

                {/* Preview */}
                {username.length >= 3 && available && (
                    <div className="rounded-xl bg-white/5 p-4">
                        <p className="text-xs text-gray-500 mb-2">Your profile will be at:</p>
                        <p className="text-sm text-[#A7F175] font-mono">
                            promptsai.com/@{username}
                        </p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isPending || !available || username.length < 3}
                    className="btn-primary w-full py-3 text-base disabled:opacity-50"
                >
                    {isPending ? "Setting up..." : "Continue"}
                </button>
            </form>

            {/* Note */}
            <p className="mt-6 text-center text-xs text-gray-600">
                You can change your username later in settings
            </p>
        </div>
    );
}
