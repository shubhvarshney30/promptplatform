import { Skeleton } from "@/components/ui/skeleton";

export function PostCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            {/* Image skeleton */}
            <Skeleton className="aspect-video w-full" />

            {/* Content */}
            <div className="p-4">
                {/* Author */}
                <div className="mb-3 flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                </div>

                {/* Title */}
                <Skeleton className="mb-2 h-6 w-3/4" />
                <Skeleton className="mb-3 h-4 w-1/2" />

                {/* Tags */}
                <div className="mb-3 flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>

                {/* Engagement */}
                <div className="flex gap-4">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-12" />
                </div>
            </div>
        </div>
    );
}
