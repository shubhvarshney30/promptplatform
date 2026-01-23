"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MyProfilePage() {
    const router = useRouter();

    useEffect(() => {
        // TODO: Get current user's username from auth state
        const currentUsername = "currentuser";
        router.replace(`/profile/${currentUsername}`);
    }, [router]);

    return (
        <div className="flex min-h-[50vh] items-center justify-center">
            <div className="text-center">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#A7F175]" />
                <p className="mt-4 text-gray-500">Loading your profile...</p>
            </div>
        </div>
    );
}
