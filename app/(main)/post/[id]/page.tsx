"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

// Mock post data
const mockPost = {
    id: "1",
    title: "Cyberpunk city at night with neon lights and flying cars",
    description: "A detailed cyberpunk cityscape with vibrant neon signs, flying vehicles, and rain-slicked streets.",
    image_url: "https://picsum.photos/800/600?random=1",
    prompt_text: "A stunning cyberpunk city at night, neon lights reflecting off wet streets, flying cars in the sky, towering skyscrapers with holographic advertisements, rain falling, cinematic lighting, highly detailed, 8k resolution, artstation trending",
    negative_prompt: "blurry, low quality, distorted, deformed",
    ai_tool: "Midjourney",
    model_version: "v5.2",
    category: "AI Art",
    tags: ["cyberpunk", "city", "neon", "futuristic", "night"],
    likes_count: 1247,
    comments_count: 89,
    saves_count: 456,
    views_count: 8900,
    created_at: "2024-01-15T10:30:00Z",
    user: {
        username: "artmaster",
        bio: "Digital artist exploring AI creativity",
        followers_count: 5200,
    },
};

const mockComments = [
    { id: "1", user: { username: "fan123" }, content: "This is absolutely stunning! Love the colors.", created_at: "2024-01-15T12:00:00Z" },
    { id: "2", user: { username: "creator99" }, content: "What settings did you use for the lighting?", created_at: "2024-01-15T14:30:00Z" },
];

export default function PostDetailPage() {
    const params = useParams();
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [copied, setCopied] = useState(false);
    const [comment, setComment] = useState("");

    const handleCopy = async () => {
        await navigator.clipboard.writeText(mockPost.prompt_text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-8">
            {/* Back Link */}
            <Link href="/feed" className="inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-white">
                ← Back to feed
            </Link>

            {/* Main Content */}
            <div className="grid gap-8 lg:grid-cols-2">
                {/* Image */}
                <div className="overflow-hidden rounded-2xl">
                    <img
                        src={mockPost.image_url}
                        alt={mockPost.title}
                        className="w-full object-cover"
                    />
                </div>

                {/* Details */}
                <div className="space-y-6">
                    {/* Author */}
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                        <div className="flex-1">
                            <Link
                                href={`/profile/${mockPost.user.username}`}
                                className="font-medium text-white hover:text-[#A7F175]"
                            >
                                @{mockPost.user.username}
                            </Link>
                            <p className="text-sm text-gray-500">
                                {mockPost.user.followers_count.toLocaleString()} followers
                            </p>
                        </div>
                        <button className="btn-secondary">Follow</button>
                    </div>

                    {/* Title & Description */}
                    <div>
                        <h1 className="text-xl font-bold text-white md:text-2xl">
                            {mockPost.title}
                        </h1>
                        <p className="mt-2 text-gray-400">{mockPost.description}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsLiked(!isLiked)}
                            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${isLiked
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                        >
                            ❤️ {mockPost.likes_count + (isLiked ? 1 : 0)}
                        </button>
                        <button className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-gray-400 hover:bg-white/10">
                            💬 {mockPost.comments_count}
                        </button>
                        <button
                            onClick={() => setIsSaved(!isSaved)}
                            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${isSaved
                                    ? "bg-[#A7F175]/10 text-[#A7F175]"
                                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                        >
                            🔖 {mockPost.saves_count + (isSaved ? 1 : 0)}
                        </button>
                    </div>

                    {/* Prompt */}
                    <div className="glass-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-semibold text-white">📝 The Prompt</h2>
                            <button
                                onClick={handleCopy}
                                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-white/20"
                            >
                                {copied ? "✓ Copied!" : "📋 Copy"}
                            </button>
                        </div>
                        <p className="font-mono text-sm leading-relaxed text-gray-300">
                            {mockPost.prompt_text}
                        </p>
                        {mockPost.negative_prompt && (
                            <div className="mt-4 border-t border-white/10 pt-4">
                                <p className="text-xs text-gray-500">Negative prompt:</p>
                                <p className="mt-1 font-mono text-sm text-gray-500">
                                    {mockPost.negative_prompt}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-3">
                        <span className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400">
                            🤖 {mockPost.ai_tool} {mockPost.model_version}
                        </span>
                        <span className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-400">
                            📂 {mockPost.category}
                        </span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                        {mockPost.tags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/search?q=%23${tag}`}
                                className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-500 transition-colors hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                            >
                                #{tag}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Comments */}
            <div className="glass-card p-6">
                <h2 className="mb-6 font-semibold text-white">
                    Comments ({mockPost.comments_count})
                </h2>

                {/* Add Comment */}
                <div className="mb-6 flex gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#A7F175] to-[#0DC7C5]" />
                    <div className="flex flex-1 gap-2">
                        <input
                            type="text"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none"
                        />
                        <button className="btn-primary px-4">Post</button>
                    </div>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                    {mockComments.map((c) => (
                        <div key={c.id} className="flex gap-3">
                            <div className="h-8 w-8 shrink-0 rounded-full bg-white/10" />
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-white">
                                        @{c.user.username}
                                    </span>
                                    <span className="text-xs text-gray-600">
                                        {new Date(c.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-400">{c.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
