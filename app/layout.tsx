import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: {
    default: "PromptsAi",
    template: "%s | PromptsAi",
  },
  description: "Discover and share amazing AI prompts with the creative community",
  keywords: ["AI prompts", "Midjourney", "DALL-E", "Stable Diffusion", "ChatGPT", "AI art"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${playfair.variable} min-h-screen bg-black text-white antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
