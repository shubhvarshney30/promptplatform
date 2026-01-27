import Link from "next/link";

export function Footer() {
    return (
        <footer className="border-t border-gray-200 bg-white py-12 dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto max-w-7xl px-4">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="text-2xl font-bold text-indigo-600">
                            PromptsAi
                        </Link>
                        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                            Discover and share amazing AI prompts with the community.
                        </p>
                    </div>

                    {/* Product */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase text-gray-900 dark:text-white">
                            Product
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <li><Link href="/explore" className="hover:text-indigo-600">Explore</Link></li>
                            <li><Link href="/trending" className="hover:text-indigo-600">Trending</Link></li>
                            <li><Link href="/create" className="hover:text-indigo-600">Create</Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase text-gray-900 dark:text-white">
                            Company
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <li><Link href="/about" className="hover:text-indigo-600">About</Link></li>
                            <li><Link href="/blog" className="hover:text-indigo-600">Blog</Link></li>
                            <li><Link href="/contact" className="hover:text-indigo-600">Contact</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold uppercase text-gray-900 dark:text-white">
                            Legal
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <li><Link href="/terms" className="hover:text-indigo-600">Terms</Link></li>
                            <li><Link href="/privacy" className="hover:text-indigo-600">Privacy</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-8 md:flex-row dark:border-gray-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        © {new Date().getFullYear()} PromptsAi. All rights reserved.
                    </p>
                    <div className="flex gap-6">
                        <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            Twitter
                        </a>
                        <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            Discord
                        </a>
                        <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            GitHub
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
