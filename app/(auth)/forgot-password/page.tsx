"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { resetPassword } from "@/app/auth/actions";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        startTransition(async () => {
            const result = await resetPassword(email);

            if (result.error) {
                setError(result.error);
            } else {
                setIsSubmitted(true);
            }
        });
    };

    if (isSubmitted) {
        return (
            <div className="glass-card p-8 text-center">
                <div className="mb-6 text-5xl">📧</div>
                <h1 className="heading-display text-2xl text-white">Check your email</h1>
                <p className="mt-4 text-gray-500">
                    We sent a password reset link to{" "}
                    <span className="text-white">{email}</span>
                </p>
                <p className="mt-2 text-sm text-gray-600">
                    Didn&apos;t receive the email? Check your spam folder or{" "}
                    <button
                        onClick={() => setIsSubmitted(false)}
                        className="text-[#A7F175] hover:text-[#8BD95E]"
                    >
                        try again
                    </button>
                </p>
                <Link href="/login" className="btn-secondary mt-8 inline-block">
                    Back to login
                </Link>
            </div>
        );
    }

    return (
        <div className="glass-card p-8">
            {/* Header */}
            <div className="mb-8 text-center">
                <h1 className="heading-display text-3xl text-white">Reset password</h1>
                <p className="mt-2 text-gray-500">
                    Enter your email and we&apos;ll send you a reset link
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

                <button
                    type="submit"
                    disabled={isPending}
                    className="btn-primary w-full py-3 text-base disabled:opacity-50"
                >
                    {isPending ? "Sending..." : "Send Reset Link"}
                </button>
            </form>

            {/* Back to Login */}
            <p className="mt-6 text-center text-sm text-gray-500">
                Remember your password?{" "}
                <Link href="/login" className="text-[#A7F175] hover:text-[#8BD95E]">
                    Sign in
                </Link>
            </p>
        </div>
    );
}
