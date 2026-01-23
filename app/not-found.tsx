import Link from "next/link";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4">
            {/* Glow Effects */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(167,241,117,0.08)_0%,transparent_70%)]" />
            </div>

            <div className="relative z-10 text-center">
                <h1 className="heading-display text-8xl text-white md:text-9xl">404</h1>
                <p className="heading-display mt-4 text-2xl text-gray-400 md:text-3xl">
                    Page not found
                </p>
                <p className="mt-4 max-w-md text-gray-500">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                    <Link href="/" className="btn-primary px-8">
                        Go home
                    </Link>
                    <Link href="/explore" className="btn-secondary">
                        Explore prompts
                    </Link>
                </div>
            </div>
        </div>
    );
}
