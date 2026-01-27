"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MultiImageUpload, UploadedImage } from "@/components/ui/MultiImageUpload";

// SVG Icons
const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
);

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const aiTools = [
    { id: "midjourney", label: "Midjourney" },
    { id: "dalle", label: "DALL-E" },
    { id: "Nano-banana", label: "Nano Banana" },
    { id: "leonardo", label: "Leonardo AI" },
    { id: "chatgpt", label: "ChatGPT" },
    { id: "claude", label: "Claude" },
    { id: "flux", label: "Flux" },
    { id: "other", label: "Other" },
];

const categories = [
    { id: "ai-art", label: "AI Art" },
    { id: "photography", label: "Photography" },
    { id: "character-design", label: "Character" },
    { id: "product-design", label: "Product" },
    { id: "marketing", label: "Marketing" },
    { id: "code-generation", label: "Code" },
];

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
    const [images, setImages] = useState<UploadedImage[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleImagesChange = (newImages: UploadedImage[]) => {
        setImages(newImages);
        setError(null);
    };

    const handleImageError = (errorMsg: string) => {
        setError(errorMsg);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (images.length === 0) {
            setError("Please upload at least one image");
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

            // First image is the cover image
            const coverImage = images[0];

            const res = await fetch("/api/posts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    image_url: coverImage.secure_url,
                    image_width: coverImage.width,
                    image_height: coverImage.height,
                    prompt_text: formData.prompt,
                    negative_prompt: formData.negativePrompt || null,
                    ai_tool: formData.aiTool,
                    model_version: formData.modelVersion || null,
                    category: formData.category || null,
                    tags,
                    // Additional images (excluding cover)
                    additional_images: images.slice(1).map((img, idx) => ({
                        image_url: img.secure_url,
                        image_width: img.width,
                        image_height: img.height,
                        display_order: idx + 1,
                    })),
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

    const inputClass = "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-600 transition-all duration-200 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/25";
    const labelClass = "mb-1.5 block text-xs font-medium text-gray-400";

    return (
        <div className="mx-auto max-w-2xl">
            {/* Compact Header */}
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <SparklesIcon />
                    <h1 className="text-lg font-semibold text-white">Create Post</h1>
                </div>
                <Link
                    href="/feed"
                    className="cursor-pointer rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-white/5 hover:text-white"
                >
                    <XIcon />
                </Link>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                    {error}
                </div>
            )}

            {/* Compact Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Two Column Layout */}
                <div className="grid gap-4 lg:grid-cols-[1fr,320px]">
                    {/* Left: Image Upload */}
                    <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                        <label className={labelClass}>Images * <span className="text-gray-600">(first image is cover)</span></label>
                        <MultiImageUpload
                            images={images}
                            onImagesChange={handleImagesChange}
                            onError={handleImageError}
                            maxImages={10}
                        />
                    </div>

                    {/* Right: Quick Fields */}
                    <div className="space-y-3">
                        {/* Title */}
                        <div>
                            <label className={labelClass}>Title *</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Give your creation a title"
                                className={inputClass}
                                maxLength={200}
                                required
                            />
                        </div>

                        {/* AI Tool */}
                        <div>
                            <label className={labelClass}>AI Tool *</label>
                            <div className="flex flex-wrap gap-1.5">
                                {aiTools.map((tool) => (
                                    <button
                                        key={tool.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, aiTool: tool.id })}
                                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 ${formData.aiTool === tool.id
                                            ? "bg-[#A7F175] text-black"
                                            : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                                            }`}
                                    >
                                        {tool.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className={labelClass}>Category</label>
                            <div className="flex flex-wrap gap-1.5">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, category: formData.category === cat.id ? "" : cat.id })}
                                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 ${formData.category === cat.id
                                            ? "bg-white/20 text-white"
                                            : "bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300"
                                            }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tags */}
                        <div>
                            <label className={labelClass}>Tags</label>
                            <input
                                type="text"
                                value={formData.tags}
                                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                placeholder="fantasy, portrait, detailed"
                                className={inputClass}
                            />
                            <p className="mt-1 text-[10px] text-gray-600">Separate with commas</p>
                        </div>
                    </div>
                </div>

                {/* Prompt - Full Width */}
                <div>
                    <label className={labelClass}>Prompt *</label>
                    <textarea
                        value={formData.prompt}
                        onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                        placeholder="Enter the prompt you used to create this image..."
                        rows={3}
                        className={`${inputClass} resize-none font-mono`}
                        required
                    />
                </div>

                {/* Advanced Toggle */}
                <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="cursor-pointer text-xs text-gray-500 transition-colors hover:text-gray-300"
                >
                    {showAdvanced ? "− Hide advanced options" : "+ Show advanced options"}
                </button>

                {/* Advanced Fields */}
                {showAdvanced && (
                    <div className="space-y-3 rounded-lg border border-white/5 bg-white/[0.01] p-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Model Version</label>
                                <input
                                    type="text"
                                    value={formData.modelVersion}
                                    onChange={(e) => setFormData({ ...formData, modelVersion: e.target.value })}
                                    placeholder="e.g., v5.2, SDXL 1.0"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Negative Prompt</label>
                                <input
                                    type="text"
                                    value={formData.negativePrompt}
                                    onChange={(e) => setFormData({ ...formData, negativePrompt: e.target.value })}
                                    placeholder="What to avoid..."
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Add any additional context or tips..."
                                rows={2}
                                className={`${inputClass} resize-none`}
                            />
                        </div>
                    </div>
                )}

                {/* Submit Actions */}
                <div className="flex items-center justify-end gap-2 border-t border-white/5 pt-4">
                    <Link
                        href="/feed"
                        className="cursor-pointer rounded-lg px-4 py-2 text-xs font-medium text-gray-500 transition-colors hover:text-white"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting || images.length === 0}
                        className="cursor-pointer rounded-lg bg-[#A7F175] px-5 py-2 text-xs font-semibold text-black transition-all duration-200 hover:bg-[#95d966] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {submitting ? (
                            <span className="flex items-center gap-2">
                                <div className="h-3 w-3 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                                Publishing...
                            </span>
                        ) : (
                            "Publish"
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
