"use client";

import { useState } from "react";

export default function SettingsPage() {
    const [profile, setProfile] = useState({
        username: "currentuser",
        email: "user@example.com",
        bio: "AI art enthusiast and prompt engineer",
    });

    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        pushNotifications: false,
        nsfwContent: false,
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">⚙️ Settings</h1>
                <p className="mt-2 text-gray-500">Manage your account and preferences</p>
            </div>

            {/* Profile Section */}
            <section className="glass-card p-6">
                <h2 className="mb-6 text-lg font-semibold text-white">Profile</h2>
                <div className="space-y-5">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                        <button className="btn-secondary">Change photo</button>
                    </div>

                    {/* Username */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Username
                        </label>
                        <input
                            type="text"
                            value={profile.username}
                            onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Email
                        </label>
                        <input
                            type="email"
                            value={profile.email}
                            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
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
                            className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        />
                    </div>

                    <button className="btn-primary">Save changes</button>
                </div>
            </section>

            {/* Preferences Section */}
            <section className="glass-card p-6">
                <h2 className="mb-6 text-lg font-semibold text-white">Preferences</h2>
                <div className="space-y-4">
                    {/* Toggle Items */}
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
