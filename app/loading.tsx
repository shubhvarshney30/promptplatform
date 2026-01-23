export default function Loading() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-black">
            {/* Animated Spinner */}
            <div className="relative">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-white/10 border-t-[#A7F175]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-8 w-8 rounded-full bg-[#A7F175]/20" />
                </div>
            </div>

            <p className="mt-6 text-gray-500">Loading...</p>
        </div>
    );
}
