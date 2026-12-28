"use client";

import { useEffect } from "react";

type ThemeType = "black" | "ivory" | "gray" | "ochre" | "yellow" | "paper";

export interface RouteThemeProps {
  theme?: ThemeType;
  bg?: string; // For explicit overrides if needed
  nav?: string; // For explicit overrides if needed
}

const THEME_MAP: Record<ThemeType, { bg: string; nav: string }> = {
  black: { bg: "var(--color-editorial-black)", nav: "#f3f1eb" },
  ivory: { bg: "var(--color-editorial-ivory)", nav: "#111111" },
  gray: { bg: "var(--color-editorial-gray)", nav: "#111111" },
  ochre: { bg: "var(--color-editorial-yellow)", nav: "#111111" },
  yellow: { bg: "var(--color-editorial-yellow)", nav: "#111111" },
  paper: { bg: "var(--color-paper)", nav: "#111111" },
};

/**
 * Centrally manages route-level themes without client-side hydration flashes
 * by safely injecting CSS variables that target :root and synchronizing document.body.
 */
export default function RouteTheme({ theme, bg, nav }: RouteThemeProps) {
  // Use explicit overrides if provided, otherwise derive from theme map
  const bgValue = bg || (theme ? THEME_MAP[theme].bg : THEME_MAP.paper.bg);
  const navValue = nav || (theme ? THEME_MAP[theme].nav : THEME_MAP.paper.nav);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.style.setProperty("--nav-color", navValue);
      document.body.style.setProperty("--page-bg", bgValue);
    }
  }, [navValue, bgValue]);

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          :root {
            --page-bg: ${bgValue};
            --nav-color: ${navValue};
          }
        `,
      }}
    />
  );
}
