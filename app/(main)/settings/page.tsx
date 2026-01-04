import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Settings - PromptGo",
    description: "Manage your account settings",
};

export default function SettingsPage() {
    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Settings
            </h1>

            {/* Profile Settings */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Profile
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Username
                        </label>
                        <input
                            type="text"
                            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800"
                            placeholder="@username"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Bio
                        </label>
                        <textarea
                            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700 dark:bg-gray-800"
                            rows={3}
                            placeholder="Tell us about yourself..."
                            maxLength={200}
                        />
                    </div>
                </div>
            </section>

            {/* Preferences */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Preferences
                </h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                            <p className="text-sm text-gray-500">Use dark theme</p>
                        </div>
                        <button className="relative h-6 w-11 rounded-full bg-gray-200 dark:bg-indigo-600">
                            <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform dark:translate-x-5" />
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Email Notifications</p>
                            <p className="text-sm text-gray-500">Receive email updates</p>
                        </div>
                        <button className="relative h-6 w-11 rounded-full bg-indigo-600">
                            <span className="absolute left-1 top-1 h-4 w-4 translate-x-5 rounded-full bg-white transition-transform" />
                        </button>
                    </div>
                </div>
            </section>

            {/* Interests */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Interests & AI Tools
                </h2>
                <p className="text-sm text-gray-500">
                    Update your interests to personalize your feed
                </p>
                <button className="mt-4 rounded-lg border border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20">
                    Edit Preferences
                </button>
            </section>

            {/* Danger Zone */}
            <section className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-900/20">
                <h2 className="mb-4 text-lg font-semibold text-red-600 dark:text-red-400">
                    Danger Zone
                </h2>
                <p className="mb-4 text-sm text-red-600 dark:text-red-400">
                    These actions are irreversible
                </p>
                <button className="rounded-lg border border-red-600 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 dark:hover:bg-red-900/40">
                    Delete Account
                </button>
            </section>

            {/* Save Button */}
            <div className="flex justify-end">
                <button className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700">
                    Save Changes
                </button>
            </div>
        </div>
    );
}
