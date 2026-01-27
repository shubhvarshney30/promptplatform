import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

export default cloudinary;

// Upload options for different use cases
export const uploadPresets = {
    // Post images - high quality, auto format
    postImage: {
        folder: "PromptsAi/posts",
        transformation: [
            { width: 2000, height: 2000, crop: "limit" },
            { quality: "auto:best" },
            { fetch_format: "auto" },
        ],
    },
    // Thumbnails for feed
    thumbnail: {
        folder: "PromptsAi/thumbnails",
        transformation: [
            { width: 400, height: 400, crop: "fill", gravity: "auto" },
            { quality: "auto:good" },
            { fetch_format: "auto" },
        ],
    },
    // Profile pictures
    avatar: {
        folder: "PromptsAi/avatars",
        transformation: [
            { width: 200, height: 200, crop: "fill", gravity: "face" },
            { quality: "auto:good" },
            { fetch_format: "auto" },
        ],
    },
    // Community chat images
    chatImage: {
        folder: "PromptsAi/chat",
        transformation: [
            { width: 1200, height: 1200, crop: "limit" },
            { quality: "auto:good" },
            { fetch_format: "auto" },
        ],
    },
};

// Types
export interface CloudinaryUploadResult {
    public_id: string;
    secure_url: string;
    url: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
    created_at: string;
}

export interface UploadResponse {
    success: boolean;
    data?: CloudinaryUploadResult;
    error?: string;
}

/**
 * Upload image to Cloudinary from base64 or URL
 */
export async function uploadImage(
    image: string,
    preset: keyof typeof uploadPresets = "postImage"
): Promise<UploadResponse> {
    try {
        const options = uploadPresets[preset];

        const result = await cloudinary.uploader.upload(image, {
            folder: options.folder,
            transformation: options.transformation,
            resource_type: "image",
        });

        return {
            success: true,
            data: {
                public_id: result.public_id,
                secure_url: result.secure_url,
                url: result.url,
                width: result.width,
                height: result.height,
                format: result.format,
                bytes: result.bytes,
                created_at: result.created_at,
            },
        };
    } catch (error) {
        console.error("Cloudinary upload error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Upload failed",
        };
    }
}

/**
 * Delete image from Cloudinary
 */
export async function deleteImage(publicId: string): Promise<boolean> {
    try {
        await cloudinary.uploader.destroy(publicId);
        return true;
    } catch (error) {
        console.error("Cloudinary delete error:", error);
        return false;
    }
}

/**
 * Generate optimized URL for an image
 */
export function getOptimizedUrl(
    publicId: string,
    options: {
        width?: number;
        height?: number;
        crop?: string;
        quality?: string;
    } = {}
): string {
    return cloudinary.url(publicId, {
        transformation: [
            {
                width: options.width,
                height: options.height,
                crop: options.crop || "fill",
                quality: options.quality || "auto",
                fetch_format: "auto",
            },
        ],
        secure: true,
    });
}

/**
 * Generate thumbnail URL
 */
export function getThumbnailUrl(publicId: string, size: number = 400): string {
    return getOptimizedUrl(publicId, {
        width: size,
        height: size,
        crop: "fill",
    });
}
