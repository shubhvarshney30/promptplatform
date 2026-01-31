"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition } from "react";

// SVG Icons
const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const ArrowRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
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

    useEffect(() => {
        if (!username || username.length < 3) {
            setAvailable(null);
            return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            setError("Only letters, numbers, underscores");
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
                    if (!data.data.available) setError("Already taken");
                }
            } catch {
                setError("Check failed");
            } finally {
                setChecking(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [username]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || username.length < 3 || username.length > 20 || available === false) return;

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
                    setError(data.error?.message || "Failed");
                }
            } catch {
                setError("Something went wrong");
            }
        });
    };

    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            {/* Icon */}
            <div className="mb-4 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <UserIcon />
                </div>
            </div>

            {/* Header */}
            <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold text-white">Choose username</h1>
                <p className="mt-1 text-sm text-gray-500">How others will find you</p>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                    <XIcon /> {error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                            placeholder="yourname"
                            className={`w-full rounded-xl border bg-white/5 py-3 pl-9 pr-10 text-white placeholder-gray-600 focus:outline-none focus:ring-2 ${available === true
                                    ? "border-green-500/50 focus:ring-green-500/30"
                                    : available === false
                                        ? "border-red-500/50 focus:ring-red-500/30"
                                        : "border-white/10 focus:ring-[#A7F175]/30"
                                }`}
                            minLength={3}
                            maxLength={20}
                            required
                            disabled={isPending}
                            autoFocus
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {checking ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                            ) : available === true ? (
                                <span className="text-green-400"><CheckIcon /></span>
                            ) : available === false ? (
                                <span className="text-red-400"><XIcon /></span>
                            ) : null}
                        </div>
                    </div>
                    <p className="mt-1 text-xs text-gray-600">3-20 chars, letters, numbers, underscores</p>
                </div>

                {/* Preview */}
                {username.length >= 3 && available && (
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                        <p className="text-xs text-gray-500">Your profile:</p>
                        <p className="font-mono text-sm text-[#A7F175]">promptsai.com/@{username}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isPending || !available || username.length < 3}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-medium text-black transition-all hover:bg-[#A7F175] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isPending ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                    ) : (
                        <>Continue <ArrowRightIcon /></>
                    )}
                </button>
            </form>

            <p className="mt-4 text-center text-xs text-gray-600">You can change this later</p>
        </div>
    );
}
