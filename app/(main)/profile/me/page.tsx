"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function MyProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCurrentUser() {
            try {
                const res = await fetch("/api/users/me");
                const data = await res.json();

                if (data.success && data.data) {
                    // Only redirect to choose-username if username is actually missing
                    if (!data.data.username || data.data.username.trim() === "") {
                        router.replace("/choose-username");
                    } else {
                        router.replace(`/profile/${data.data.username}`);
                    }
                } else {
                    // Not logged in, redirect to login
                    router.replace("/login");
                }
            } catch (error) {
                console.error("Failed to fetch current user:", error);
                router.replace("/login");
            } finally {
                setLoading(false);
            }
        }

        fetchCurrentUser();
    }, [router]);

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#A7F175]" />
                    <p className="mt-4 text-gray-500">Loading your profile...</p>
                </div>
            </div>
        );
    }

    return null;
}
