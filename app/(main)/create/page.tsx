"use client";

import Link from "next/link";
import { useState } from "react";

const aiTools = [
    { id: "midjourney", label: "Midjourney" },
    { id: "dalle", label: "DALL-E" },
    { id: "stable-diffusion", label: "Stable Diffusion" },
    { id: "leonardo", label: "Leonardo AI" },
    { id: "chatgpt", label: "ChatGPT" },
    { id: "other", label: "Other" },
];

const categories = [
    { id: "ai-art", label: "AI Art" },
    { id: "photography", label: "Photography" },
    { id: "character", label: "Character Design" },
    { id: "product", label: "Product" },
    { id: "marketing", label: "Marketing" },
    { id: "code", label: "Code" },
];

export default function CreatePage() {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        prompt: "",
        negativePrompt: "",
        aiTool: "",
        category: "",
        tags: "",
    });
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">Create Post</h1>
                <p className="mt-2 text-gray-500">Share your prompt with the community</p>
            </div>

            {/* Form */}
            <form className="space-y-6">
                {/* Image Upload */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Image *
                    </label>
                    <div
                        className={`relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${imagePreview
                                ? "border-transparent"
                                : "border-white/10 hover:border-white/20"
                            }`}
                    >
                        {imagePreview ? (
                            <>
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="h-full w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => setImagePreview(null)}
                                    className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                                >
                                    ✕
                                </button>
                            </>
                        ) : (
                            <div className="text-center">
                                <div className="text-4xl">📷</div>
                                <p className="mt-2 text-sm text-gray-500">
                                    Drop your image here or click to upload
                                </p>
                                <p className="mt-1 text-xs text-gray-600">
                                    PNG, JPG, WebP up to 10MB
                                </p>
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="absolute inset-0 cursor-pointer opacity-0"
                        />
                    </div>
                </div>

                {/* Title */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Title *
                    </label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Give your creation a catchy title"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        maxLength={200}
                        required
                    />
                </div>

                {/* Prompt */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Prompt *
                    </label>
                    <textarea
                        value={formData.prompt}
                        onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                        placeholder="Enter the prompt you used to create this image..."
                        rows={4}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                        required
                    />
                </div>

                {/* Negative Prompt */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Negative Prompt (optional)
                    </label>
                    <textarea
                        value={formData.negativePrompt}
                        onChange={(e) => setFormData({ ...formData, negativePrompt: e.target.value })}
                        placeholder="What to avoid in the generation..."
                        rows={2}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                    />
                </div>

                {/* AI Tool & Category Row */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            AI Tool *
                        </label>
                        <select
                            value={formData.aiTool}
                            onChange={(e) => setFormData({ ...formData, aiTool: e.target.value })}
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                            required
                        >
                            <option value="" className="bg-black">Select a tool</option>
                            {aiTools.map((tool) => (
                                <option key={tool.id} value={tool.id} className="bg-black">
                                    {tool.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-400">
                            Category *
                        </label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                            required
                        >
                            <option value="" className="bg-black">Select a category</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id} className="bg-black">
                                    {cat.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Tags */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Tags (comma separated)
                    </label>
                    <input
                        type="text"
                        value={formData.tags}
                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                        placeholder="fantasy, portrait, detailed"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Description (optional)
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Add any additional context or tips..."
                        rows={3}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                    />
                </div>

                {/* Submit */}
                <div className="flex items-center justify-end gap-4 pt-4">
                    <Link href="/feed" className="btn-secondary">
                        Cancel
                    </Link>
                    <button type="submit" className="btn-primary px-8">
                        Publish
                    </button>
                </div>
            </form>
        </div>
    );
}
