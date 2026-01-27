/**
 * Site configuration
 */
export const siteConfig = {
    name: "PromptsAi",
    description: "Discover and share amazing AI prompts with the community",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ogImage: "/og-image.png",
    links: {
        twitter: "https://twitter.com/PromptsAi",
        github: "https://github.com/PromptsAi",
        discord: "https://discord.gg/PromptsAi",
    },
    creator: "PromptsAi Team",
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
        site: "@PromptsAi",
    },
} as const;
