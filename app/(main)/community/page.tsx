"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Channel {
    id: string;
    name: string;
    slug: string;
    description: string;
    icon: string;
    member_count: number;
    message_count: number;
    online_count: number;
}

// Format large numbers
const formatCount = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
};

function ChannelCard({ channel }: { channel: Channel }) {
    return (
        <Link
            href={`/community/${channel.slug}`}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-all duration-300 hover:border-[#A7F175]/30 hover:bg-white/[0.04]"
        >
            {/* Icon */}
            <div className="mb-3 text-4xl">{channel.icon}</div>

            {/* Name */}
            <h3 className="mb-1 text-lg font-semibold text-white group-hover:text-[#A7F175] transition-colors">
                {channel.name}
            </h3>

            {/* Description */}
            <p className="mb-4 text-sm text-gray-500 line-clamp-2">
                {channel.description}
            </p>

            {/* Stats */}
            <div className="flex items-center gap-4 text-xs text-gray-600">
                <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                    {formatCount(channel.online_count)} online
                </span>
                <span>{formatCount(channel.message_count)} messages</span>
            </div>

            {/* Hover glow */}
            <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="absolute inset-0 bg-gradient-to-br from-[#A7F175]/5 to-transparent" />
            </div>
        </Link>
    );
}

function ChannelSkeleton() {
    return (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 animate-pulse">
            <div className="mb-3 h-10 w-10 rounded-lg bg-white/10" />
            <div className="mb-1 h-5 w-24 rounded bg-white/10" />
            <div className="mb-4 h-8 w-full rounded bg-white/5" />
            <div className="flex gap-4">
                <div className="h-3 w-16 rounded bg-white/5" />
                <div className="h-3 w-20 rounded bg-white/5" />
            </div>
        </div>
    );
}

export default function CommunityPage() {
    const [channels, setChannels] = useState<Channel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchChannels();
    }, []);

    const fetchChannels = async () => {
        try {
            const res = await fetch("/api/community/channels");
            const data = await res.json();

            if (data.success) {
                setChannels(data.data);
            } else {
                setError(data.error?.message || "Failed to load channels");
            }
        } catch (err) {
            console.error("Fetch channels error:", err);
            setError("Failed to load channels");
        } finally {
            setLoading(false);
        }
    };

    // Group channels into categories
    const imageChannels = channels.filter(c =>
        ["midjourney", "dalle", "stable-diffusion", "leonardo", "flux"].includes(c.slug)
    );
    const textChannels = channels.filter(c =>
        ["chatgpt", "gemini", "claude"].includes(c.slug)
    );
    const otherChannels = channels.filter(c =>
        ["runway", "general"].includes(c.slug)
    );

    return (
        <div className="mx-auto max-w-6xl space-y-8">
            {/* Header */}
            <div className="text-center">
                <h1 className="heading-display text-4xl text-white mb-2">
                    🌐 Community
                </h1>
                <p className="text-gray-500 max-w-lg mx-auto">
                    Connect with AI enthusiasts, share tips, and discuss the latest in AI tools
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400 text-center">
                    {error}
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[...Array(9)].map((_, i) => (
                        <ChannelSkeleton key={i} />
                    ))}
                </div>
            )}

            {/* Channels Grid */}
            {!loading && !error && (
                <>
                    {/* Image AI Section */}
                    {imageChannels.length > 0 && (
                        <div>
                            <h2 className="mb-4 text-sm font-medium text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <span>🎨</span> Image Generation
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {imageChannels.map(channel => (
                                    <ChannelCard key={channel.id} channel={channel} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Text AI Section */}
                    {textChannels.length > 0 && (
                        <div>
                            <h2 className="mb-4 text-sm font-medium text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <span>💬</span> Language Models
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {textChannels.map(channel => (
                                    <ChannelCard key={channel.id} channel={channel} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Other Section */}
                    {otherChannels.length > 0 && (
                        <div>
                            <h2 className="mb-4 text-sm font-medium text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <span>🌐</span> More Channels
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {otherChannels.map(channel => (
                                    <ChannelCard key={channel.id} channel={channel} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {channels.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-gray-500">No channels available</p>
                        </div>
                    )}
                </>
            )}

            {/* Stats Footer */}
            {!loading && channels.length > 0 && (
                <div className="flex justify-center gap-8 pt-8 border-t border-white/5">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">
                            {channels.length}
                        </div>
                        <div className="text-xs text-gray-500">Channels</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">
                            {formatCount(channels.reduce((sum, c) => sum + c.online_count, 0))}
                        </div>
                        <div className="text-xs text-gray-500">Online Now</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">
                            {formatCount(channels.reduce((sum, c) => sum + c.message_count, 0))}
                        </div>
                        <div className="text-xs text-gray-500">Total Messages</div>
                    </div>
                </div>
            )}
        </div>
    );
}
