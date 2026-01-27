"use client";

import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  // Showcase images for the carousel
  const showcaseImages = [
    { url: "https://picsum.photos/320/420?random=1", alt: "AI Art 1" },
    { url: "https://picsum.photos/320/420?random=2", alt: "AI Art 2" },
    { url: "https://picsum.photos/320/420?random=3", alt: "AI Art 3" },
    { url: "https://picsum.photos/320/420?random=4", alt: "AI Art 4" },
    { url: "https://picsum.photos/320/420?random=5", alt: "AI Art 5" },
    { url: "https://picsum.photos/320/420?random=6", alt: "AI Art 6" },
  ];

  const showcaseImages2 = [
    { url: "https://picsum.photos/320/420?random=7", alt: "AI Art 7" },
    { url: "https://picsum.photos/320/420?random=8", alt: "AI Art 8" },
    { url: "https://picsum.photos/320/420?random=9", alt: "AI Art 9" },
    { url: "https://picsum.photos/320/420?random=10", alt: "AI Art 10" },
    { url: "https://picsum.photos/320/420?random=11", alt: "AI Art 11" },
    { url: "https://picsum.photos/320/420?random=12", alt: "AI Art 12" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Edge Glow Effects */}
      <div className="edge-glow-left" />
      <div className="edge-glow-right" />

      {/* Navigation */}
      <nav className="relative z-50 mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-semibold tracking-tight">PromptsAi</span>
        </Link>

        {/* Center Nav Links - Hidden on mobile */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/explore"
            className="text-sm text-gray-400 transition-colors hover:text-white"
          >
            Explore
          </Link>
          <Link
            href="/trending"
            className="text-sm text-gray-400 transition-colors hover:text-white"
          >
            Discover
          </Link>
          <Link
            href="/about"
            className="text-sm text-gray-400 transition-colors hover:text-white"
          >
            About
          </Link>
        </div>

        {/* CTA Button */}
        <Link href="/signup" className="btn-primary">
          Get Started
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 lg:px-10 lg:pt-24">
        {/* Background Glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2">
          <div className="glow-teal absolute inset-0" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto max-w-5xl text-center">
          {/* Main Heading */}
          <h1
            className="heading-display heading-lg mb-6 animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.1s" }}
          >
            Creative freedom
          </h1>

          {/* Sub Heading */}
          <p
            className="heading-display mb-6 text-2xl italic text-gray-300 md:text-3xl lg:text-4xl animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.2s" }}
          >
            (With every prompt)
          </p>

          {/* Description */}
          <p
            className="mx-auto mb-10 max-w-2xl text-base text-gray-500 md:text-lg animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.3s" }}
          >
            Discover, share, and learn from the best AI prompts. Join a
            community of creators pushing the boundaries of AI-generated art.
          </p>

          {/* CTA Buttons */}
          <div
            className="flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.4s" }}
          >
            <Link href="/signup" className="btn-primary px-10 py-4 text-base">
              Start Creating
            </Link>
            <Link href="/explore" className="btn-secondary">
              Explore Prompts
            </Link>
          </div>

          {/* Powered By */}
          <p
            className="mt-8 text-xs text-gray-600 animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.5s" }}
          >
            Powered by the community
          </p>
        </div>
      </section>

      {/* Image Carousel Section */}
      <section className="relative mt-20 overflow-hidden lg:mt-32">
        {/* First Row - Scrolls Left */}
        <div className="relative mb-6 overflow-hidden">
          <div className="flex animate-scroll-left gap-6">
            {/* Images set 1 */}
            {showcaseImages.map((image, index) => (
              <div
                key={`row1-a-${index}`}
                className="group relative shrink-0 overflow-hidden rounded-2xl"
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-[300px] w-[240px] object-cover transition-transform duration-500 group-hover:scale-110 md:h-[400px] md:w-[320px]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="text-sm font-medium text-white">AI Artwork</p>
                  <p className="text-xs text-gray-300">Midjourney v5</p>
                </div>
              </div>
            ))}
            {/* Duplicate for seamless loop */}
            {showcaseImages.map((image, index) => (
              <div
                key={`row1-b-${index}`}
                className="group relative shrink-0 overflow-hidden rounded-2xl"
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-[300px] w-[240px] object-cover transition-transform duration-500 group-hover:scale-110 md:h-[400px] md:w-[320px]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            ))}
          </div>
        </div>

        {/* Second Row - Scrolls Right */}
        <div className="relative overflow-hidden">
          <div className="flex animate-scroll-right gap-6">
            {/* Images set 2 */}
            {showcaseImages2.map((image, index) => (
              <div
                key={`row2-a-${index}`}
                className="group relative shrink-0 overflow-hidden rounded-2xl"
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-[300px] w-[240px] object-cover transition-transform duration-500 group-hover:scale-110 md:h-[400px] md:w-[320px]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            ))}
            {/* Duplicate for seamless loop */}
            {showcaseImages2.map((image, index) => (
              <div
                key={`row2-b-${index}`}
                className="group relative shrink-0 overflow-hidden rounded-2xl"
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-[300px] w-[240px] object-cover transition-transform duration-500 group-hover:scale-110 md:h-[400px] md:w-[320px]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Text Marquee Section */}
      <section className="relative mt-20 overflow-hidden border-y border-white/5 py-6 lg:mt-32">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(4)].map((_, i) => (
            <span
              key={i}
              className="heading-display mx-8 text-4xl uppercase tracking-wider text-white/10 md:text-6xl lg:text-7xl"
            >
              TRUE CREATIVE FREEDOM • SHARE YOUR PROMPTS • JOIN THE COMMUNITY •
            </span>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative px-6 py-20 lg:px-10 lg:py-32">
        {/* Background Glow */}
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-[500px] w-[500px] -translate-y-1/2">
          <div className="glow-purple absolute inset-0" />
        </div>
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-[400px] w-[400px]">
          <div className="glow-lime absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <h2 className="heading-display heading-md mb-6">
            An experience that adapts
            <br />
            <span className="text-gradient">to you</span>
          </h2>

          <p className="mx-auto mb-16 max-w-2xl text-gray-500">
            PromptsAi comes with powerful tools to discover, enhance, and share
            AI prompts. Whether you're a creator or a learner, our platform
            flexes to your workflow.
          </p>

          {/* Feature Cards */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Card 1 */}
            <div className="glass-card p-8 text-left transition-transform duration-300 hover:scale-[1.02]">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#A7F175]/10 text-2xl">
                🎨
              </div>
              <h3 className="mb-2 text-lg font-semibold">Discover</h3>
              <p className="text-sm text-gray-500">
                Explore thousands of AI-generated artworks and learn from the
                prompts behind them.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-card p-8 text-left transition-transform duration-300 hover:scale-[1.02]">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0DC7C5]/10 text-2xl">
                ✨
              </div>
              <h3 className="mb-2 text-lg font-semibold">Enhance</h3>
              <p className="text-sm text-gray-500">
                Use our AI assistant to refine and improve your prompts for
                better results.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-card p-8 text-left transition-transform duration-300 hover:scale-[1.02]">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10 text-2xl">
                🚀
              </div>
              <h3 className="mb-2 text-lg font-semibold">Share</h3>
              <p className="text-sm text-gray-500">
                Build your reputation by sharing your best prompts with the
                creative community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative px-6 py-20 lg:px-10 lg:py-32">
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <h2 className="heading-display heading-md mb-6">
            Ready to start?
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-gray-500">
            Join thousands of creators who are already sharing and discovering
            the best AI prompts.
          </p>
          <Link href="/signup" className="btn-primary px-12 py-4 text-base">
            Get PromptsAi Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-12 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">PromptsAi</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/about" className="hover:text-white">
              About
            </Link>
          </div>
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} PromptsAi
          </p>
        </div>
      </footer>
    </div>
  );
}