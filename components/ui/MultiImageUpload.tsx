"use client";

import { useState, useCallback, useRef } from "react";

export interface UploadedImage {
    id: string; // Temporary ID for UI
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    display_order: number;
}

interface MultiImageUploadProps {
    images: UploadedImage[];
    onImagesChange: (images: UploadedImage[]) => void;
    onError?: (error: string) => void;
    maxImages?: number;
    maxSizeMB?: number;
    className?: string;
}

export function MultiImageUpload({
    images,
    onImagesChange,
    onError,
    maxImages = 10,
    maxSizeMB = 10,
    className = "",
}: MultiImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const uploadFile = useCallback(
        async (file: File, tempId: string): Promise<UploadedImage | null> => {
            // Validate file type
            const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!validTypes.includes(file.type)) {
                onError?.("Invalid file type. Please upload JPG, PNG, WebP, or GIF.");
                return null;
            }

            // Validate file size
            const maxSize = maxSizeMB * 1024 * 1024;
            if (file.size > maxSize) {
                onError?.(`File too large. Maximum size is ${maxSizeMB}MB.`);
                return null;
            }

            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("preset", "postImage");

                // Simulate progress
                const progressInterval = setInterval(() => {
                    setUploadProgress((prev) => ({
                        ...prev,
                        [tempId]: Math.min((prev[tempId] || 0) + 10, 90),
                    }));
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

                setUploadProgress((prev) => ({
                    ...prev,
                    [tempId]: 100,
                }));

                return {
                    id: tempId,
                    public_id: data.data.public_id,
                    secure_url: data.data.secure_url,
                    width: data.data.width,
                    height: data.data.height,
                    display_order: 0,
                };
            } catch (error) {
                console.error("Upload error:", error);
                onError?.(error instanceof Error ? error.message : "Upload failed");
                return null;
            }
        },
        [maxSizeMB, onError]
    );

    const handleFiles = useCallback(
        async (files: FileList) => {
            if (images.length + files.length > maxImages) {
                onError?.(`Maximum ${maxImages} images allowed.`);
                return;
            }

            setIsUploading(true);

            const uploadPromises = Array.from(files).map(async (file, index) => {
                const tempId = `temp_${Date.now()}_${index}`;
                setUploadProgress((prev) => ({ ...prev, [tempId]: 0 }));
                return uploadFile(file, tempId);
            });

            const results = await Promise.all(uploadPromises);
            const successfulUploads = results.filter((r): r is UploadedImage => r !== null);

            if (successfulUploads.length > 0) {
                const newImages = [
                    ...images,
                    ...successfulUploads.map((img, idx) => ({
                        ...img,
                        display_order: images.length + idx,
                    })),
                ];
                onImagesChange(newImages);
            }

            setIsUploading(false);
            setUploadProgress({});
        },
        [images, maxImages, onError, uploadFile, onImagesChange]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragActive(false);

            if (e.dataTransfer.files.length > 0) {
                handleFiles(e.dataTransfer.files);
            }
        },
        [handleFiles]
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
            if (e.target.files && e.target.files.length > 0) {
                handleFiles(e.target.files);
            }
        },
        [handleFiles]
    );

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleRemove = useCallback(
        (id: string) => {
            const newImages = images
                .filter((img) => img.id !== id)
                .map((img, idx) => ({ ...img, display_order: idx }));
            onImagesChange(newImages);
        },
        [images, onImagesChange]
    );

    const handleMoveUp = useCallback(
        (index: number) => {
            if (index === 0) return;
            const newImages = [...images];
            [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
            onImagesChange(newImages.map((img, idx) => ({ ...img, display_order: idx })));
        },
        [images, onImagesChange]
    );

    const handleMoveDown = useCallback(
        (index: number) => {
            if (index === images.length - 1) return;
            const newImages = [...images];
            [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
            onImagesChange(newImages.map((img, idx) => ({ ...img, display_order: idx })));
        },
        [images, onImagesChange]
    );

    return (
        <div className={className}>
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleChange}
                multiple
                className="hidden"
            />

            {/* Image previews grid */}
            {images.length > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {images.map((image, index) => (
                        <div
                            key={image.id}
                            className="group relative aspect-square overflow-hidden rounded-xl border border-white/10"
                        >
                            <img
                                src={image.secure_url}
                                alt={`Image ${index + 1}`}
                                className="h-full w-full object-cover"
                            />

                            {/* Cover badge for first image */}
                            {index === 0 && (
                                <div className="absolute left-2 top-2 rounded bg-[#A7F175] px-2 py-0.5 text-xs font-medium text-black">
                                    Cover
                                </div>
                            )}

                            {/* Actions overlay */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                                <div className="flex gap-1">
                                    {index > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => handleMoveUp(index)}
                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
                                            title="Move left"
                                        >
                                            ←
                                        </button>
                                    )}
                                    {index < images.length - 1 && (
                                        <button
                                            type="button"
                                            onClick={() => handleMoveDown(index)}
                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
                                            title="Move right"
                                        >
                                            →
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleRemove(image.id)}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/80 text-white hover:bg-red-500"
                                    title="Remove"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload area */}
            {images.length < maxImages && (
                <div
                    onClick={handleClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${dragActive
                            ? "border-[#A7F175] bg-[#A7F175]/10"
                            : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
                        } ${isUploading ? "pointer-events-none opacity-50" : ""}`}
                >
                    {isUploading ? (
                        <div className="text-center">
                            <div className="mb-2 text-lg">Uploading...</div>
                            <div className="flex gap-1">
                                {Object.entries(uploadProgress).map(([id, progress]) => (
                                    <div
                                        key={id}
                                        className="h-2 w-12 overflow-hidden rounded-full bg-white/20"
                                    >
                                        <div
                                            className="h-full bg-[#A7F175] transition-all"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mb-2 text-4xl">📷</div>
                            <p className="text-sm text-gray-400">
                                {images.length === 0
                                    ? "Click or drag images to upload"
                                    : "Add more images"}
                            </p>
                            <p className="mt-1 text-xs text-gray-600">
                                JPG, PNG, WebP, GIF • Max {maxSizeMB}MB • Up to {maxImages} images
                            </p>
                            {images.length > 0 && (
                                <p className="mt-1 text-xs text-[#A7F175]">
                                    {images.length} of {maxImages} images
                                </p>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
