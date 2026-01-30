"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updatePassword } from "@/app/auth/actions";

export default function ResetPasswordPage() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [isPending, startTransition] = useTransition();

    const validatePassword = (pwd: string) => {
        if (pwd.length < 8) {
            return "Password must be at least 8 characters";
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        // Validate password
        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        // Check passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        startTransition(async () => {
            const result = await updatePassword(password);

            if (result.error) {
                setError(result.error);
            } else {
                setSuccess(true);
                // Redirect to login after 2 seconds
                setTimeout(() => {
                    router.push("/login");
                }, 2000);
            }
        });
    };

    if (success) {
        return (
            <div className="glass-card p-8 text-center">
                <div className="mb-4 text-5xl">✓</div>
                <h1 className="heading-display text-2xl text-white">Password Updated!</h1>
                <p className="mt-2 text-gray-500">
                    Your password has been reset successfully.
                </p>
                <p className="mt-4 text-sm text-gray-600">
                    Redirecting to login...
                </p>
            </div>
        );
    }

    return (
        <div className="glass-card p-8">
            {/* Header */}
            <div className="mb-8 text-center">
                <h1 className="heading-display text-3xl text-white">Reset Password</h1>
                <p className="mt-2 text-gray-500">Enter your new password below</p>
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
                        New Password
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        required
                        minLength={8}
                        disabled={isPending}
                    />
                    <p className="mt-1 text-xs text-gray-600">
                        Must be at least 8 characters
                    </p>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        required
                        disabled={isPending}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isPending || !password || !confirmPassword}
                    className="btn-primary w-full py-3"
                >
                    {isPending ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                    fill="none"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                />
                            </svg>
                            Updating...
                        </span>
                    ) : (
                        "Update Password"
                    )}
                </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center">
                <Link
                    href="/login"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                >
                    ← Back to login
                </Link>
            </div>
        </div>
    );
}
