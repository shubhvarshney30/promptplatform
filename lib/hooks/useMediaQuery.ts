"use client";

import { useState, useEffect } from "react";

/**
 * Breakpoints matching Tailwind defaults
 */
const BREAKPOINTS = {
    sm: "(min-width: 640px)",
    md: "(min-width: 768px)",
    lg: "(min-width: 1024px)",
    xl: "(min-width: 1280px)",
    "2xl": "(min-width: 1536px)",
} as const;

type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * Hook to check if a media query matches
 */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        const mediaQuery = window.matchMedia(query);
        setMatches(mediaQuery.matches);

        const handler = (event: MediaQueryListEvent) => {
            setMatches(event.matches);
        };

        mediaQuery.addEventListener("change", handler);
        return () => mediaQuery.removeEventListener("change", handler);
    }, [query]);

    return matches;
}

/**
 * Hook to check if screen is at least a certain breakpoint
 */
export function useBreakpoint(breakpoint: Breakpoint): boolean {
    return useMediaQuery(BREAKPOINTS[breakpoint]);
}

/**
 * Hook to check if screen is mobile
 */
export function useIsMobile(): boolean {
    return !useBreakpoint("md");
}
