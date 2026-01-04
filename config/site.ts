/**
 * Site configuration
 */
export const siteConfig = {
    name: "PromptGo",
    description: "Discover and share amazing AI prompts with the community",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ogImage: "/og-image.png",
    links: {
        twitter: "https://twitter.com/promptgo",
        github: "https://github.com/promptgo",
        discord: "https://discord.gg/promptgo",
    },
    creator: "PromptGo Team",
    keywords: [
        "AI prompts",
        "Midjourney",
        "DALL-E",
        "Stable Diffusion",
        "ChatGPT",
        "AI art",
        "prompt engineering",
        "AI community",
    ],
} as const;

/**
 * SEO defaults
 */
export const defaultSEO = {
    title: {
        default: siteConfig.name,
        template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    openGraph: {
        type: "website",
        locale: "en_US",
        url: siteConfig.url,
        siteName: siteConfig.name,
    },
    twitter: {
        card: "summary_large_image",
        site: "@promptgo",
    },
} as const;
