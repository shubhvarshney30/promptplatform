"use client";

import { useState, useCallback, useRef } from "react";

interface UploadedImage {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
}

interface ImageUploadProps {
    onUpload: (image: UploadedImage) => void;
    onError?: (error: string) => void;
    preset?: "postImage" | "thumbnail" | "avatar" | "chatImage";
    className?: string;
    aspectRatio?: string;
    maxSizeMB?: number;
    children?: React.ReactNode;
    buttonText?: string;
}

export function ImageUpload({
    onUpload,
    onError,
    preset = "postImage",
    className = "",
    aspectRatio = "aspect-video",
    maxSizeMB = 10,
    children,
    buttonText,
}: ImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(
        async (file: File) => {
            // Validate file type
            const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!validTypes.includes(file.type)) {
                onError?.("Invalid file type. Please upload JPG, PNG, WebP, or GIF.");
                return;
            }

            // Validate file size
            const maxSize = maxSizeMB * 1024 * 1024;
            if (file.size > maxSize) {
                onError?.(`File too large. Maximum size is ${maxSizeMB}MB.`);
                return;
            }

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);

            // Upload to server
            setIsUploading(true);
            setProgress(0);

            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("preset", preset);

                // Simulate progress (actual progress would require XHR)
                const progressInterval = setInterval(() => {
                    setProgress((prev) => Math.min(prev + 10, 90));
                }, 200);

                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                clearInterval(progressInterval);

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || "Upload failed");
                }

                const data = await response.json();
                setProgress(100);

                onUpload({
                    public_id: data.data.public_id,
                    secure_url: data.data.secure_url,
                    width: data.data.width,
                    height: data.data.height,
                });
            } catch (error) {
                console.error("Upload error:", error);
                onError?.(error instanceof Error ? error.message : "Upload failed");
                setPreview(null);
            } finally {
                setIsUploading(false);
                setProgress(0);
            }
        },
        [preset, maxSizeMB, onUpload, onError]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragActive(false);

            const file = e.dataTransfer.files[0];
            if (file) {
                handleFile(file);
            }
        },
        [handleFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
    }, []);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                handleFile(file);
            }
        },
        [handleFile]
    );

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleRemove = useCallback(() => {
        setPreview(null);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }, []);

    return (
        <div className={className}>
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleChange}
                className="hidden"
            />

            {preview ? (
                <div className={`relative ${aspectRatio} w-full overflow-hidden rounded-xl border border-white/10`}>
                    <img
                        src={preview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                    />

                    {isUploading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
                            <div className="mb-2 text-white">Uploading... {progress}%</div>
                            <div className="h-2 w-48 overflow-hidden rounded-full bg-white/20">
                                <div
                                    className="h-full bg-[#A7F175] transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {!isUploading && (
                        <button
                            onClick={handleRemove}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                        >
                            ✕
                        </button>
                    )}
                </div>
            ) : children ? (
                <div
                    onClick={handleClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`cursor-pointer ${dragActive ? "ring-2 ring-[#A7F175]" : ""}`}
                >
                    {children}
                </div>
            ) : buttonText ? (
                <button
                    type="button"
                    onClick={handleClick}
                    disabled={isUploading}
                    className={className || "btn-secondary"}
                >
                    {isUploading ? "Uploading..." : buttonText}
                </button>
            ) : (
                <div
                    onClick={handleClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`${aspectRatio} flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${dragActive
                        ? "border-[#A7F175] bg-[#A7F175]/10"
                        : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
                        }`}
                >
                    <div className="mb-2 text-4xl">📷</div>
                    <p className="text-sm text-gray-400">
                        {dragActive ? "Drop image here" : "Click or drag image to upload"}
                    </p>
                    <p className="mt-1 text-xs text-gray-600">
                        JPG, PNG, WebP, GIF • Max {maxSizeMB}MB
                    </p>
                </div>
            )}
        </div>
    );
}
