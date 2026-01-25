"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "@/components/ui/ImageUpload";

const aiTools = [
    { id: "midjourney", label: "Midjourney" },
    { id: "dalle", label: "DALL-E" },
    { id: "stable-diffusion", label: "Stable Diffusion" },
    { id: "leonardo", label: "Leonardo AI" },
    { id: "chatgpt", label: "ChatGPT" },
    { id: "claude", label: "Claude" },
    { id: "other", label: "Other" },
];

const categories = [
    { id: "ai-art", label: "AI Art" },
    { id: "photography", label: "Photography" },
    { id: "character-design", label: "Character Design" },
    { id: "product-design", label: "Product" },
    { id: "marketing", label: "Marketing" },
    { id: "code-generation", label: "Code" },
];

interface UploadedImage {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
}

export default function CreatePage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        prompt: "",
        negativePrompt: "",
        aiTool: "",
        modelVersion: "",
        category: "",
        tags: "",
    });
    const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = (image: UploadedImage) => {
        setUploadedImage(image);
        setError(null);
    };

    const handleImageError = (errorMsg: string) => {
        setError(errorMsg);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!uploadedImage) {
            setError("Please upload an image");
            return;
        }

        if (!formData.title || !formData.prompt || !formData.aiTool) {
            setError("Please fill in all required fields");
            return;
        }

        try {
            setSubmitting(true);
            setError(null);

            const tags = formData.tags
                .split(",")
                .map((t) => t.trim().toLowerCase())
                .filter((t) => t.length > 0);

            const res = await fetch("/api/posts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    image_url: uploadedImage.secure_url,
                    prompt_text: formData.prompt,
                    negative_prompt: formData.negativePrompt || null,
                    ai_tool: formData.aiTool,
                    model_version: formData.modelVersion || null,
                    category: formData.category || null,
                    tags,
                }),
            });

            const data = await res.json();

            if (data.success) {
                router.push(`/post/${data.data.id}`);
            } else {
                setError(data.error?.message || "Failed to create post");
            }
        } catch (err) {
            console.error("Submit error:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">Create Post</h1>
                <p className="mt-2 text-gray-500">Share your prompt with the community</p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Image *
                    </label>
                    <ImageUpload
                        preset="postImage"
                        onUpload={handleImageUpload}
                        onError={handleImageError}
                        aspectRatio="aspect-video"
                    />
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
                            Category
                        </label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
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

                {/* Model Version */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                        Model Version (optional)
                    </label>
                    <input
                        type="text"
                        value={formData.modelVersion}
                        onChange={(e) => setFormData({ ...formData, modelVersion: e.target.value })}
                        placeholder="e.g., v5.2, SDXL 1.0"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-600 transition-colors focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/50"
                    />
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
                    <button
                        type="submit"
                        disabled={submitting || !uploadedImage}
                        className="btn-primary px-8 disabled:opacity-50"
                    >
                        {submitting ? "Publishing..." : "Publish"}
                    </button>
                </div>
            </form>
        </div>
    );
}
