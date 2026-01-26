"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { SettingsSkeleton } from "@/components/ui/Loader";
import { SettingsIcon, UserIcon } from "@/components/ui/Icons";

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
                setSuccess("Profile updated!");
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError(data.error?.message || "Failed to update");
            }
        } catch (err) {
            setError("Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = (image: { secure_url: string }) => {
        setProfile({ ...profile, profile_picture_url: image.secure_url });
    };

    const inputClass = "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-600 transition-all duration-200 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/25";
    const labelClass = "mb-1.5 block text-xs font-medium text-gray-400";

    if (loading) {
        return (
            <div className="mx-auto max-w-xl space-y-4">
                <div className="flex items-center gap-2">
                    <SettingsIcon className="h-5 w-5 text-gray-400" />
                    <h1 className="text-lg font-semibold text-white">Settings</h1>
                </div>
                <SettingsSkeleton />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-xl space-y-4">
            {/* Compact Header */}
            <div className="flex items-center gap-2">
                <SettingsIcon className="h-5 w-5 text-gray-400" />
                <h1 className="text-lg font-semibold text-white">Settings</h1>
            </div>

            {/* Messages */}
            {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                    {error}
                </div>
            )}
            {success && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs text-green-400">
                    {success}
                </div>
            )}

            {/* Profile Section */}
            <section className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-gray-500">Profile</h2>
                <div className="space-y-4">
                    {/* Avatar */}
                    <div className="flex items-center gap-3">
                        {profile.profile_picture_url ? (
                            <img
                                src={profile.profile_picture_url}
                                alt={profile.username}
                                className="h-14 w-14 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]">
                                <UserIcon className="h-6 w-6 text-white" />
                            </div>
                        )}
                        <ImageUpload
                            preset="avatar"
                            onUpload={handleImageUpload}
                            onError={(err) => setError(err)}
                            className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                            buttonText="Change"
                        />
                    </div>

                    {/* Username */}
                    <div>
                        <label className={labelClass}>Username</label>
                        <input
                            type="text"
                            value={profile.username}
                            disabled
                            className={`${inputClass} cursor-not-allowed text-gray-500`}
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className={labelClass}>Email</label>
                        <input
                            type="email"
                            value={profile.email}
                            disabled
                            className={`${inputClass} cursor-not-allowed text-gray-500`}
                        />
                    </div>

                    {/* Bio */}
                    <div>
                        <label className={labelClass}>Bio</label>
                        <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                            rows={2}
                            placeholder="Tell us about yourself..."
                            className={`${inputClass} resize-none`}
                        />
                    </div>

                    {/* Website & Twitter Row */}
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Website</label>
                            <input
                                type="url"
                                value={profile.website_url}
                                onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
                                placeholder="https://yoursite.com"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Twitter</label>
                            <div className="flex">
                                <span className="flex items-center rounded-l-lg border border-r-0 border-white/10 bg-white/5 px-2 text-xs text-gray-500">@</span>
                                <input
                                    type="text"
                                    value={profile.twitter_handle}
                                    onChange={(e) => setProfile({ ...profile, twitter_handle: e.target.value })}
                                    placeholder="username"
                                    className={`${inputClass} rounded-l-none`}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="cursor-pointer rounded-lg bg-[#A7F175] px-4 py-2 text-xs font-semibold text-black transition-all duration-200 hover:bg-[#95d966] disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </section>

            {/* Preferences Section */}
            <section className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-gray-500">Preferences</h2>
                <div className="space-y-2">
                    {[
                        { key: "emailNotifications", label: "Email notifications", desc: "Receive email updates" },
                        { key: "pushNotifications", label: "Push notifications", desc: "Browser notifications" },
                        { key: "nsfwContent", label: "NSFW content", desc: "Show mature content" },
                    ].map((item) => (
                        <div
                            key={item.key}
                            className="flex items-center justify-between rounded-lg bg-white/[0.02] p-3"
                        >
                            <div>
                                <p className="text-sm font-medium text-white">{item.label}</p>
                                <p className="text-xs text-gray-500">{item.desc}</p>
                            </div>
                            <button
                                onClick={() =>
                                    setPreferences({
                                        ...preferences,
                                        [item.key]: !preferences[item.key as keyof typeof preferences],
                                    })
                                }
                                className={`flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition-colors ${preferences[item.key as keyof typeof preferences]
                                    ? "bg-[#A7F175]"
                                    : "bg-white/20"
                                    }`}
                            >
                                <div
                                    className={`h-4 w-4 rounded-full bg-white transition-transform ${preferences[item.key as keyof typeof preferences]
                                        ? "translate-x-4"
                                        : ""
                                        }`}
                                />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* Danger Zone */}
            <section className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-red-400">Danger Zone</h2>
                <p className="mb-3 text-xs text-gray-500">
                    Once deleted, your account cannot be recovered.
                </p>
                <button className="cursor-pointer rounded-lg border border-red-500/50 bg-transparent px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10">
                    Delete account
                </button>
            </section>
        </div>
    );
}
