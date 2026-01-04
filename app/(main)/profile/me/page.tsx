import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    title: "My Profile - PromptGo",
    description: "View and edit your profile",
};

export default function MyProfilePage() {
    // TODO: Get current user and redirect to their profile
    // const user = await getCurrentUser();
    // redirect(`/profile/${user.username}`);

    return (
        <div className="space-y-6">
            <div className="text-center">
                <p className="text-gray-500 dark:text-gray-400">
                    Redirecting to your profile...
                </p>
            </div>
        </div>
    );
}
