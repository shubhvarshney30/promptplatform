"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { SettingsSkeleton } from "@/components/ui/Loader";

interface UserProfile {
    username: string;
    email: string;
    bio: string;
    profile_picture_url: string | null;
    website_url: string;
    twitter_handle: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [profile, setProfile] = useState<UserProfile>({
        username: "",
        email: "",
        bio: "",
        profile_picture_url: null,
        website_url: "",
        twitter_handle: "",
    });

    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        pushNotifications: false,
        nsfwContent: false,
    });

    // Fetch current user profile
    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch("/api/users/me");
                const data = await res.json();

                if (data.success && data.data) {
                    setProfile({
                        username: data.data.username || "",
                        email: data.data.email || "",
                        bio: data.data.bio || "",
                        profile_picture_url: data.data.profile_picture_url,
                        website_url: data.data.website_url || "",
                        twitter_handle: data.data.twitter_handle || "",
                    });
                } else {
                    router.push("/login");
                }
            } catch (err) {
                console.error("Failed to fetch profile:", err);
                router.push("/login");
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, [router]);

    const handleSaveProfile = async () => {
        try {
            setSaving(true);
            setError(null);
            setSuccess(null);

            const res = await fetch(`/api/users/${profile.username}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bio: profile.bio,
                    website_url: profile.website_url || null,
                    twitter_handle: profile.twitter_handle || null,
                    profile_picture_url: profile.profile_picture_url,
                }),
            });

            const data = await res.json();

            if (data.success) {
                setSuccess("Profile updated successfully!");
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError(data.error?.message || "Failed to update profile");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = (image: { secure_url: string }) => {
        setProfile({ ...profile, profile_picture_url: image.secure_url });
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="heading-display text-2xl text-white md:text-3xl">⚙️ Settings</h1>
                    <p className="mt-2 text-gray-500">Loading...</p>
                </div>
                <SettingsSkeleton />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">⚙️ Settings</h1>
                <p className="mt-2 text-gray-500">Manage your account and preferences</p>
            </div>

            {/* Error/Success Messages */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            )}
            {success && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-400">
                    {success}
                </div>
            )}

            {/* Profile Section */}
            <section className="glass-card p-6">
                <h2 className="mb-6 text-lg font-semibold text-white">Profile</h2>
                <div className="space-y-5">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                        {profile.profile_picture_url ? (
                            <img
                                src={profile.profile_picture_url}
                                alt={profile.username}
                                className="h-20 w-20 rounded-full object-cover"
                            />
                        ) : (
                            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                        )}
                        <div>
                            <ImageUpload
                                preset="avatar"
                                onUpload={handleImageUpload}
                                onError={(err) => setError(err)}
                                className="btn-secondary"
                                buttonText="Change photo"
                            />
                        </div>
                    </div>

                    {/* Username (read-only) */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Username
                        </label>
                        <input
                            type="text"
                            value={profile.username}
                            disabled
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-gray-400 cursor-not-allowed"
                        />
                        <p className="mt-1 text-xs text-gray-600">Username cannot be changed</p>
                    </div>

                    {/* Email (read-only) */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Email
                        </label>
                        <input
                            type="email"
                            value={profile.email}
                            disabled
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-gray-400 cursor-not-allowed"
                        />
                    </div>

                    {/* Bio */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Bio
                        </label>
                        <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                            rows={3}
                            placeholder="Tell us about yourself..."
                            className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </div>

                    {/* Website */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Website
                        </label>
                        <input
                            type="url"
                            value={profile.website_url}
                            onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
                            placeholder="https://yoursite.com"
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </div>

                    {/* Twitter */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Twitter Handle
                        </label>
                        <div className="flex items-center">
                            <span className="rounded-l-xl border border-r-0 border-white/10 bg-white/5 px-4 py-3 text-gray-500">@</span>
                            <input
                                type="text"
                                value={profile.twitter_handle}
                                onChange={(e) => setProfile({ ...profile, twitter_handle: e.target.value })}
                                placeholder="username"
                                className="w-full rounded-r-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="btn-primary disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </section>

            {/* Preferences Section */}
            <section className="glass-card p-6">
                <h2 className="mb-6 text-lg font-semibold text-white">Preferences</h2>
                <div className="space-y-4">
                    {[
                        { key: "emailNotifications", label: "Email notifications", desc: "Receive email updates about activity" },
                        { key: "pushNotifications", label: "Push notifications", desc: "Get notified in your browser" },
                        { key: "nsfwContent", label: "Show NSFW content", desc: "Display mature content in feed" },
                    ].map((item) => (
                        <div
                            key={item.key}
                            className="flex items-center justify-between rounded-xl bg-white/5 p-4"
                        >
                            <div>
                                <p className="font-medium text-white">{item.label}</p>
                                <p className="text-sm text-gray-500">{item.desc}</p>
                            </div>
                            <button
                                onClick={() =>
                                    setPreferences({
                                        ...preferences,
                                        [item.key]: !preferences[item.key as keyof typeof preferences],
                                    })
                                }
                                className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${preferences[item.key as keyof typeof preferences]
                                    ? "bg-[#A7F175]"
                                    : "bg-white/20"
                                    }`}
                            >
                                <div
                                    className={`h-5 w-5 rounded-full bg-white transition-transform ${preferences[item.key as keyof typeof preferences]
                                        ? "translate-x-5"
                                        : ""
                                        }`}
                                />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* Danger Zone */}
            <section className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <h2 className="mb-4 text-lg font-semibold text-red-400">Danger Zone</h2>
                <p className="mb-4 text-sm text-gray-500">
                    Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="rounded-xl border border-red-500/50 bg-transparent px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10">
                    Delete account
                </button>
            </section>
        </div>
    );
}
