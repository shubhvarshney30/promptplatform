"use client";

interface LoaderProps {
    size?: "sm" | "md" | "lg";
    text?: string;
    fullScreen?: boolean;
    className?: string;
}

export function Loader({ size = "md", text, fullScreen = false, className = "" }: LoaderProps) {
    const sizeClasses = {
        sm: "h-5 w-5 border-2",
        md: "h-8 w-8 border-3",
        lg: "h-12 w-12 border-4",
    };

    const loader = (
        <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
            <div
                className={`animate-spin rounded-full border-white/10 border-t-[#A7F175] ${sizeClasses[size]}`}
            />
            {text && <p className="text-sm text-gray-500">{text}</p>}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                {loader}
            </div>
        );
    }

    return loader;
}

// Skeleton loading components for different content types
export function PostCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02]">
            <div className="aspect-[4/5] bg-white/5" />
            <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-white/10" />
                    <div className="h-3 w-20 rounded bg-white/10" />
                </div>
                <div className="h-4 w-full rounded bg-white/10" />
                <div className="h-3 w-24 rounded bg-white/10" />
            </div>
        </div>
    );
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(count)].map((_, i) => (
                <PostCardSkeleton key={i} />
            ))}
        </div>
    );
}

export function ProfileSkeleton() {
    return (
        <div className="glass-card p-6 animate-pulse">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="h-24 w-24 rounded-full bg-white/10" />
                <div className="flex-1 space-y-4 text-center sm:text-left">
                    <div className="h-6 w-32 rounded bg-white/10 mx-auto sm:mx-0" />
                    <div className="h-4 w-64 rounded bg-white/10 mx-auto sm:mx-0" />
                    <div className="flex gap-6 justify-center sm:justify-start">
                        <div className="h-10 w-16 rounded bg-white/10" />
                        <div className="h-10 w-16 rounded bg-white/10" />
                        <div className="h-10 w-16 rounded bg-white/10" />
                    </div>
                </div>
                <div className="h-10 w-24 rounded-full bg-white/10" />
            </div>
        </div>
    );
}

export function NotificationSkeleton() {
    return (
        <div className="animate-pulse flex gap-4 rounded-xl bg-white/[0.02] p-4">
            <div className="h-10 w-10 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/4 rounded bg-white/10" />
            </div>
        </div>
    );
}

export function NotificationListSkeleton({ count = 5 }: { count?: number }) {
    return (
        <div className="space-y-2">
            {[...Array(count)].map((_, i) => (
                <NotificationSkeleton key={i} />
            ))}
        </div>
    );
}

export function CommentSkeleton() {
    return (
        <div className="animate-pulse flex gap-3">
            <div className="h-8 w-8 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="h-4 w-full rounded bg-white/10" />
            </div>
        </div>
    );
}

export function TrendingItemSkeleton() {
    return (
        <div className="animate-pulse flex gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="h-10 w-10 rounded-full bg-white/10" />
            <div className="h-20 w-20 rounded-xl bg-white/10" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/4 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/10" />
            </div>
        </div>
    );
}

export function TrendingListSkeleton({ count = 5 }: { count?: number }) {
    return (
        <div className="space-y-4">
            {[...Array(count)].map((_, i) => (
                <TrendingItemSkeleton key={i} />
            ))}
        </div>
    );
}

export function SearchResultSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-white/5 bg-white/[0.02]">
            <div className="aspect-[3/4] bg-white/5" />
            <div className="p-3 space-y-2">
                <div className="h-4 w-3/4 rounded bg-white/5" />
                <div className="h-3 w-1/2 rounded bg-white/5" />
            </div>
        </div>
    );
}

export function SettingsSkeleton() {
    return (
        <div className="glass-card p-6 animate-pulse">
            <div className="h-6 w-32 rounded bg-white/10 mb-6" />
            <div className="space-y-5">
                <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-full bg-white/10" />
                    <div className="h-10 w-32 rounded bg-white/10" />
                </div>
                <div className="h-12 w-full rounded bg-white/10" />
                <div className="h-12 w-full rounded bg-white/10" />
                <div className="h-24 w-full rounded bg-white/10" />
            </div>
        </div>
    );
}
