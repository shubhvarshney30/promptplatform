"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// SVG Icons - Professional, consistent icon set
const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
  </svg>
);

const RocketIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
  </svg>
);

const LightBulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
  </svg>
);

const ChatBubbleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
  </svg>
);

// AI Tool Logos
const aiTools = [
  { name: "ChatGPT", icon: "💬" },
  { name: "Midjourney", icon: "🎨" },
  { name: "DALL-E", icon: "🖼️" },
  { name: "Claude", icon: "🤖" },
  { name: "Stable Diffusion", icon: "🌊" },
  { name: "Gemini", icon: "✨" },
];

// Stats
const stats = [
  { value: "50K+", label: "Prompts Shared" },
  { value: "12K+", label: "Active Creators" },
  { value: "1M+", label: "Monthly Views" },
  { value: "98%", label: "Satisfaction" },
];

// Features
const features = [
  {
    icon: SparklesIcon,
    title: "AI Prompt Enhancement",
    description: "Our AI assistant analyzes your prompts and suggests improvements for better results. Get expert-level prompts without the learning curve.",
    color: "from-[#A7F175] to-[#7CC94D]",
  },
  {
    icon: LightBulbIcon,
    title: "Learn from the Best",
    description: "See exactly what prompts created stunning AI art. Every post reveals the full prompt, settings, and techniques used.",
    color: "from-[#0DC7C5] to-[#0A9E9C]",
  },
  {
    icon: UsersIcon,
    title: "Creator Community",
    description: "Connect with thousands of AI enthusiasts. Follow top creators, save inspiring prompts, and build your reputation.",
    color: "from-purple-500 to-purple-600",
  },
  {
    icon: ChatBubbleIcon,
    title: "Tool-Specific Channels",
    description: "Join dedicated chat rooms for ChatGPT, Midjourney, DALL-E, and more. Get help and share tips with tool experts.",
    color: "from-orange-500 to-orange-600",
  },
];

// Problems we solve
const problems = [
  {
    problem: "Prompt engineering is trial and error",
    solution: "Learn from proven prompts that actually work",
  },
  {
    problem: "AI knowledge is scattered across the web",
    solution: "One platform. All the best prompts. Organized.",
  },
  {
    problem: "No way to showcase your AI expertise",
    solution: "Build your profile. Gain followers. Get recognized.",
  },
  {
    problem: "You're learning AI alone",
    solution: "Join a community of 12,000+ creators",
  },
];

// Testimonials
const testimonials = [
  {
    quote: "PromptsAi transformed how I use Midjourney. I went from mediocre images to professional-quality art in weeks.",
    author: "Sarah Chen",
    role: "Digital Artist",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  },
  {
    quote: "The prompt enhancement AI is incredible. It takes my basic ideas and turns them into detailed, effective prompts.",
    author: "Marcus Johnson",
    role: "Content Creator",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    quote: "Finally a community where I can share my AI work and actually get meaningful feedback. This is the future.",
    author: "Priya Sharma",
    role: "AI Enthusiast",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Aurora Background */}
      <div className="aurora-container">
        {/* Animated gradient layers */}
        <div className="aurora-layer aurora-1" />
        <div className="aurora-layer aurora-2" />
        <div className="aurora-layer aurora-3" />

        {/* Pulsing glow orbs */}
        <div className="aurora-glow aurora-glow-1" />
        <div className="aurora-glow aurora-glow-2" />
        <div className="aurora-glow aurora-glow-3" />
      </div>

      {/* Navigation */}
      <nav className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${scrolled ? "bg-black/80 backdrop-blur-xl border-b border-white/5" : ""}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <img src="/withoutbgLogoEdited.png" alt="PromptsAi" className="h-8 w-8" />
            <span className="text-xl font-semibold tracking-tight">PromptsAi</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link href="/explore" className="text-sm text-gray-400 transition-colors hover:text-white">
              Explore
            </Link>
            <Link href="/community" className="text-sm text-gray-400 transition-colors hover:text-white">
              Community
            </Link>
            <Link href="/trending" className="text-sm text-gray-400 transition-colors hover:text-white">
              Trending
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden text-sm text-gray-400 transition-colors hover:text-white md:block">
              Sign In
            </Link>
            <Link href="/signup" className="group flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-all hover:bg-[#A7F175]">
              Get Started
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-32 lg:px-10 lg:pt-40">
        <div className="mx-auto max-w-5xl">
          {/* Badge */}
          <div className="mb-8 flex justify-center animate-fade-in-up opacity-0" style={{ animationDelay: "0s" }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A7F175]/20 bg-[#A7F175]/5 px-4 py-1.5 text-sm text-[#A7F175]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A7F175] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#A7F175]" />
              </span>
              The #1 platform for AI prompt creators
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="text-center text-4xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl animate-fade-in-up opacity-0" style={{ animationDelay: "0.1s" }}>
            Stop guessing.<br />
            <span className="bg-gradient-to-r from-[#A7F175] via-[#0DC7C5] to-purple-400 bg-clip-text text-transparent">
              Start creating.
            </span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg text-gray-400 md:text-xl animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s" }}>
            PromptsAi is where AI creators share the prompts behind their work.
            Learn from proven techniques, enhance your prompts with AI, and join
            a community of 12,000+ creators.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-up opacity-0" style={{ animationDelay: "0.3s" }}>
            <Link href="/signup" className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-base font-medium text-black transition-all hover:bg-[#A7F175] sm:w-auto">
              Start for Free
              <ArrowRightIcon />
            </Link>
            <Link href="/explore" className="group flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-8 py-4 text-base font-medium text-white transition-all hover:bg-white/10 sm:w-auto">
              <PlayIcon />
              See How It Works
            </Link>
          </div>

          {/* AI Tools Row */}
          <div className="mt-16 flex flex-col items-center animate-fade-in-up opacity-0" style={{ animationDelay: "0.4s" }}>
            <p className="mb-4 text-sm text-gray-600">Works with all major AI tools</p>
            <div className="flex flex-wrap justify-center gap-4">
              {aiTools.map((tool) => (
                <div key={tool.name} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-400">
                  <span>{tool.icon}</span>
                  <span>{tool.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {/* <section className="mt-32 border-y border-white/5 bg-white/[0.02] py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-white md:text-4xl">{stat.value}</div>
                <div className="mt-1 text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Problem → Solution Section */}
      <section className="relative px-6 py-32 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold md:text-5xl">
              The struggle is <span className="text-gray-500 line-through">real</span>{" "}
              <span className="bg-gradient-to-r from-[#A7F175] to-[#0DC7C5] bg-clip-text text-transparent">over.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-500">
              We built PromptsAi because we were tired of the same frustrations.
              Here's how we solve them.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {problems.map((item, index) => (
              <div key={index} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-all duration-300 hover:border-[#A7F175]/30 hover:bg-white/[0.04]">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#A7F175]/10 text-[#A7F175]">
                    <CheckIcon />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 line-through">{item.problem}</p>
                    <p className="mt-2 text-lg font-medium text-white">{item.solution}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative px-6 py-32 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold md:text-5xl">
              Everything you need to{" "}
              <span className="bg-gradient-to-r from-[#A7F175] to-[#0DC7C5] bg-clip-text text-transparent">
                master AI prompts
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-500">
              From discovering proven prompts to enhancing your own — we've built
              the complete toolkit for AI creators.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {features.map((feature, index) => (
              <div key={index} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-all duration-300 hover:border-white/20">
                {/* Gradient blob */}
                <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${feature.color} opacity-10 blur-3xl transition-opacity duration-500 group-hover:opacity-20`} />

                <div className="relative">
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} text-white`}>
                    <feature.icon />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-white">{feature.title}</h3>
                  <p className="text-gray-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative px-6 py-32 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold md:text-5xl">
              From zero to AI expert in{" "}
              <span className="bg-gradient-to-r from-[#A7F175] to-[#0DC7C5] bg-clip-text text-transparent">
                3 simple steps
              </span>
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Discover",
                description: "Browse thousands of AI artworks and see the exact prompts that created them. Filter by tool, style, or creator.",
              },
              {
                step: "02",
                title: "Learn",
                description: "Study what makes prompts effective. Save your favorites to a personal collection for future reference.",
              },
              {
                step: "03",
                title: "Create",
                description: "Apply what you've learned. Share your work, get feedback, and build your reputation as an AI creator.",
              },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="mb-4 text-6xl font-bold text-white/5">{item.step}</div>
                <h3 className="mb-2 text-xl font-semibold text-white">{item.title}</h3>
                <p className="text-gray-500">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="relative px-6 py-32 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold md:text-5xl">
              Loved by{" "}
              <span className="bg-gradient-to-r from-[#A7F175] to-[#0DC7C5] bg-clip-text text-transparent">
                creators worldwide
              </span>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="rounded-2xl border border-white/10 bg-white/[0.02] p-8">
                <p className="mb-6 text-gray-300">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-white">{testimonial.author}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative px-6 py-32 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-12 text-center md:p-16">
            {/* Glow */}
            <div className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A7F175]/20 blur-3xl" />

            <div className="relative">
              <h2 className="mb-4 text-3xl font-bold md:text-5xl">
                Ready to create<br />
                <span className="bg-gradient-to-r from-[#A7F175] to-[#0DC7C5] bg-clip-text text-transparent">
                  your best AI work?
                </span>
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-gray-400">
                Join 12,000+ creators who are already discovering, learning,
                and sharing the best AI prompts. It's free to start.
              </p>
              <Link href="/signup" className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-base font-medium text-black transition-all hover:bg-[#A7F175]">
                Create Your Free Account
                <ArrowRightIcon />
              </Link>
              <p className="mt-4 text-sm text-gray-600">
                No credit card required • Free forever for personal use
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 md:grid-cols-4">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-3">
                <img src="/withoutbgLogoEdited.png" alt="PromptsAi" className="h-8 w-8" />
                <span className="text-xl font-semibold">PromptsAi</span>
              </Link>
              <p className="mt-4 max-w-sm text-gray-500">
                The social platform for AI prompt creators. Discover, share,
                and learn from the best prompts in the community.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="mb-4 font-medium text-white">Product</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li><Link href="/explore" className="hover:text-white transition-colors">Explore</Link></li>
                <li><Link href="/trending" className="hover:text-white transition-colors">Trending</Link></li>
                <li><Link href="/community" className="hover:text-white transition-colors">Community</Link></li>
                <li><Link href="/create" className="hover:text-white transition-colors">Create</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-medium text-white">Company</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 md:flex-row">
            <p className="text-sm text-gray-600">
              © {new Date().getFullYear()} PromptsAi. All rights reserved.
            </p>
            <div className="flex gap-6 text-gray-500">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Twitter
              </a>
              <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Discord
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}