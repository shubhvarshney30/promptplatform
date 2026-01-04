import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Sign Up - PromptGo",
    description: "Create your PromptGo account",
};

export default function SignupPage() {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Create an account
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Join the AI prompt community
                </p>
            </div>

            {/* TODO: Add SignupForm component */}
            <div className="space-y-4">
                <p className="text-center text-sm text-gray-500">
                    Signup form will be implemented here
                </p>
            </div>
        </div>
    );
}
