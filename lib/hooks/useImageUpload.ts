"use client";

import { useState, useCallback } from "react";

interface UploadedImage {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
}

interface UseImageUploadOptions {
    preset?: "postImage" | "thumbnail" | "avatar" | "chatImage";
    onSuccess?: (image: UploadedImage) => void;
    onError?: (error: string) => void;
}

export function useImageUpload(options: UseImageUploadOptions = {}) {
    const { preset = "postImage", onSuccess, onError } = options;

    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
    const [error, setError] = useState<string | null>(null);

    const upload = useCallback(
        async (file: File) => {
            // Validate file type
            const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!validTypes.includes(file.type)) {
                const errorMsg = "Invalid file type. Please upload JPG, PNG, WebP, or GIF.";
                setError(errorMsg);
                onError?.(errorMsg);
                return null;
            }

            // Validate file size (10MB)
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
                const errorMsg = "File too large. Maximum size is 10MB.";
                setError(errorMsg);
                onError?.(errorMsg);
                return null;
            }

            setIsUploading(true);
            setProgress(0);
            setError(null);

            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("preset", preset);

                // Simulate progress
                const progressInterval = setInterval(() => {
                    setProgress((prev) => Math.min(prev + 10, 90));
                }, 200);

                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                clearInterval(progressInterval);
                setProgress(100);

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || "Upload failed");
                }

                const data = await response.json();
                const image: UploadedImage = {
                    public_id: data.data.public_id,
                    secure_url: data.data.secure_url,
                    width: data.data.width,
                    height: data.data.height,
                };

                setUploadedImage(image);
                onSuccess?.(image);
                return image;
            } catch (err) {
                const errorMsg = err instanceof Error ? err.message : "Upload failed";
                setError(errorMsg);
                onError?.(errorMsg);
                return null;
            } finally {
                setIsUploading(false);
                setProgress(0);
            }
        },
        [preset, onSuccess, onError]
    );

    const reset = useCallback(() => {
        setUploadedImage(null);
        setError(null);
        setProgress(0);
    }, []);

    return {
        upload,
        reset,
        isUploading,
        progress,
        uploadedImage,
        error,
    };
}
