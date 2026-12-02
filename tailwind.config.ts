import type { Config } from "tailwindcss";

/**
 * Design tokens — "Teal & orange grade".
 *
 * The classic film colour grade: deep teal shadows (dark, not black),
 * warm cream ink, tangerine highlights (iris) for actions and accents, and
 * aqua (ultra) for light and glow. Note: `ink` is the text colour.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#0E2A2F", // page — deep teal
          deep: "#0A1F23", // recessed wells, image backs
          raised: "#143840", // cards and panels
          edge: "#235058", // hairlines
        },
        ink: {
          DEFAULT: "#F6EFE4", // primary text — warm cream
          dim: "#A7C1BE", // secondary text
          faint: "#6C8D8B", // tertiary
        },
        iris: {
          DEFAULT: "#FF8A3D", // tangerine — the accent
          soft: "#FFBE8E",
        },
        ultra: "#3FD0C9", // aqua — light and glow
        warm: "#FFD08A", // golden highlight
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        shell: "88rem",
        prose: "40ch",
        copy: "60ch",
      },
      borderRadius: {
        card: "1.75rem",
        frame: "2.25rem",
      },
      transitionTimingFunction: {
        cut: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
        600: "600ms",
        1200: "1200ms",
      },
      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.06) inset, 0 24px 60px -30px rgba(0,0,0,0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
