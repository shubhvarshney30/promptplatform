"use client";

import { useState, useCallback } from "react";

interface ImageData {
    id: string;
    image_url: string;
    thumbnail_url?: string;
    image_width?: number;
    image_height?: number;
    display_order: number;
}

interface ImageCarouselProps {
    images: ImageData[];
    className?: string;
}

export function ImageCarousel({ images, className = "" }: ImageCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);

    const handlePrevious = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }, [images.length]);

    const handleNext = useCallback(() => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, [images.length]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "ArrowLeft") {
                handlePrevious();
            } else if (e.key === "ArrowRight") {
                handleNext();
            } else if (e.key === "Escape") {
                setIsZoomed(false);
            }
        },
        [handleNext, handlePrevious]
    );

    if (!images || images.length === 0) {
        return null;
    }

    // Single image - no carousel needed
    if (images.length === 1) {
        return (
            <div className={`relative overflow-hidden rounded-xl ${className}`}>
                <img
                    src={images[0].image_url}
                    alt="Post image"
                    className="h-full w-full object-contain"
                />
            </div>
        );
    }

    const currentImage = images[currentIndex];

    return (
        <div
            className={`relative ${className}`}
            tabIndex={0}
            onKeyDown={handleKeyDown}
        >
            {/* Main image */}
            <div className="relative overflow-hidden rounded-xl bg-black/20">
                <img
                    src={currentImage.image_url}
                    alt={`Image ${currentIndex + 1} of ${images.length}`}
                    className="h-full w-full object-contain cursor-zoom-in"
                    onClick={() => setIsZoomed(true)}
                />

                {/* Navigation arrows */}
                <button
                    onClick={handlePrevious}
                    className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-all hover:bg-black/70"
                    aria-label="Previous image"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <button
                    onClick={handleNext}
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-all hover:bg-black/70"
                    aria-label="Next image"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>

                {/* Image counter */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
                    {currentIndex + 1} / {images.length}
                </div>
            </div>

            {/* Thumbnail strip */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                    <button
                        key={image.id}
                        onClick={() => setCurrentIndex(index)}
                        className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg transition-all ${index === currentIndex
                                ? "ring-2 ring-[#A7F175] ring-offset-2 ring-offset-black"
                                : "opacity-60 hover:opacity-100"
                            }`}
                    >
                        <img
                            src={image.thumbnail_url || image.image_url}
                            alt={`Thumbnail ${index + 1}`}
                            className="h-full w-full object-cover"
                        />
                    </button>
                ))}
            </div>

            {/* Dot indicators for mobile */}
            <div className="mt-2 flex justify-center gap-1.5 sm:hidden">
                {images.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`h-2 w-2 rounded-full transition-all ${index === currentIndex
                                ? "w-4 bg-[#A7F175]"
                                : "bg-white/30 hover:bg-white/50"
                            }`}
                        aria-label={`Go to image ${index + 1}`}
                    />
                ))}
            </div>

            {/* Zoom overlay */}
            {isZoomed && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
                    onClick={() => setIsZoomed(false)}
                >
                    <button
                        onClick={() => setIsZoomed(false)}
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                        ✕
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handlePrevious();
                        }}
                        className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <img
                        src={currentImage.image_url}
                        alt={`Image ${currentIndex + 1}`}
                        className="max-h-[90vh] max-w-[90vw] object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                        }}
                        className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
                        {currentIndex + 1} / {images.length}
                    </div>
                </div>
            )}
        </div>
    );
}
