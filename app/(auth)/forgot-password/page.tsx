import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Reset Password - PromptGo",
    description: "Reset your PromptGo password",
};

export default function ForgotPasswordPage() {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Reset your password
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Enter your email and we'll send you a reset link
                </p>
            </div>

            {/* TODO: Add ForgotPasswordForm component */}
            <div className="space-y-4">
                <p className="text-center text-sm text-gray-500">
                    Password reset form will be implemented here
                </p>
            </div>
        </div>
    );
}
