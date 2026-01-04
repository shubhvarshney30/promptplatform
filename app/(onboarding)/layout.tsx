import { ReactNode } from "react";

interface OnboardingLayoutProps {
    children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4 dark:from-gray-900 dark:via-gray-950 dark:to-indigo-950">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-indigo-600">PromptGo</h1>
            </div>
            <div className="w-full max-w-lg">
                {children}
            </div>
        </div>
    );
}
