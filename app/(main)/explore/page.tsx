"use client";

import Link from "next/link";

const categories = [
    { id: "ai-art", label: "AI Art", icon: "🎨", count: 12500 },
    { id: "photography", label: "Photography", icon: "📷", count: 8900 },
    { id: "character", label: "Characters", icon: "👤", count: 7200 },
    { id: "product", label: "Product", icon: "📦", count: 5600 },
    { id: "marketing", label: "Marketing", icon: "📝", count: 4300 },
    { id: "code", label: "Code", icon: "💻", count: 3800 },
];

const popularTags = [
    "midjourney", "dalle", "portrait", "landscape", "fantasy", "scifi",
    "minimalist", "abstract", "realistic", "anime", "cyberpunk", "nature"
];

const featuredPosts = [
    { id: "1", image: "https://picsum.photos/400/500?random=10", title: "Epic fantasy landscape" },
    { id: "2", image: "https://picsum.photos/400/500?random=11", title: "Futuristic architecture" },
    { id: "3", image: "https://picsum.photos/400/500?random=12", title: "Abstract digital art" },
    { id: "4", image: "https://picsum.photos/400/500?random=13", title: "Character concept art" },
];

export default function ExplorePage() {
    return (
        <div className="space-y-10">
            {/* Header */}
            <div>
                <h1 className="heading-display text-2xl text-white md:text-3xl">Explore</h1>
                <p className="mt-2 text-gray-500">Discover amazing prompts by category</p>
            </div>

            {/* Categories Grid */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">Categories</h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/explore?category=${cat.id}`}
                            className="group flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-white/10 hover:bg-white/[0.05]"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-2xl transition-transform group-hover:scale-110">
                                {cat.icon}
                            </div>
                            <div>
                                <p className="font-medium text-white">{cat.label}</p>
                                <p className="text-sm text-gray-500">{cat.count.toLocaleString()} prompts</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Popular Tags */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">Popular Tags</h2>
                <div className="flex flex-wrap gap-2">
                    {popularTags.map((tag) => (
                        <Link
                            key={tag}
                            href={`/search?q=%23${tag}`}
                            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-400 transition-all hover:border-[#A7F175]/50 hover:bg-[#A7F175]/10 hover:text-[#A7F175]"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">Featured Today</h2>
                    <Link href="/trending" className="text-sm text-[#A7F175] hover:text-[#8BD95E]">
                        View all →
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {featuredPosts.map((post) => (
                        <Link
                            key={post.id}
                            href={`/post/${post.id}`}
                            className="group relative aspect-[3/4] overflow-hidden rounded-xl"
                        >
                            <img
                                src={post.image}
                                alt={post.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                            <div className="absolute bottom-0 left-0 right-0 translate-y-4 p-4 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                                <p className="text-sm font-medium text-white">{post.title}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
