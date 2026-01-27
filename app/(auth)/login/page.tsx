"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { signIn, signInWithGoogle } from "@/app/auth/actions";

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isPending, startTransition] = useTransition();

    const redirectTo = searchParams.get("redirect") || "/feed";
    const authError = searchParams.get("error");
    const verified = searchParams.get("verified") === "true";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        startTransition(async () => {
            const result = await signIn(email, password);

            if (result.error) {
                setError(result.error);
            } else {
                router.push(redirectTo);
                router.refresh();
            }
        });
    };

    const handleGoogleSignIn = () => {
        startTransition(async () => {
            const result = await signInWithGoogle();

            if (result.error) {
                setError(result.error);
            } else if (result.url) {
                window.location.href = result.url;
            }
        });
    };

    return (
        <div className="glass-card p-8">
            {/* Header */}
            <div className="mb-8 text-center">
                <h1 className="heading-display text-3xl text-white">Welcome back</h1>
                <p className="mt-2 text-gray-500">Sign in to continue your creative journey</p>
            </div>

            {/* Success Message */}
            {verified && (
                <div className="mb-4 rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-sm text-green-400">
                    ✅ Email verified successfully! You can now sign in.
                </div>
            )}

            {/* Error Display */}
            {(error || authError) && (
                <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
                    {error || (authError === "auth_callback_error" ? "Authentication failed. Please try again." :
                        authError === "verification_failed" ? "Email verification failed. Please try again." : authError)}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Email
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        required
                        disabled={isPending}
                    />
                </div>

                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-400">
                            Password
                        </label>
                        <Link
                            href="/forgot-password"
                            className="text-sm text-[#A7F175] hover:text-[#8BD95E]"
                        >
                            Forgot?
                        </Link>
                    </div>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        required
                        disabled={isPending}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isPending}
                    className="btn-primary w-full py-3 text-base disabled:opacity-50"
                >
                    {isPending ? "Signing in..." : "Sign In"}
                </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-sm text-gray-600">or</span>
                <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* OAuth */}
            <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isPending}
                className="btn-secondary flex w-full items-center justify-center gap-3 py-3 disabled:opacity-50"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                </svg>
                {isPending ? "Connecting..." : "Continue with Google"}
            </button>

            {/* Sign Up Link */}
            <p className="mt-6 text-center text-sm text-gray-500">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="text-[#A7F175] hover:text-[#8BD95E]">
                    Sign up
                </Link>
            </p>
        </div>
    );
}
