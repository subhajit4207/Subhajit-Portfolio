import type { Config } from "tailwindcss";

/**
 * Design tokens for the Subhajit Mondal portfolio.
 *
 * The palette is derived from colour grading rather than from a generic
 * dark-UI theme: warm practical light (tungsten) against cool, lifted
 * shadows (steel), sitting on a warm auditorium black (stage).
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        stage: {
          DEFAULT: "#100E0C", // page background — warm near-black
          deep: "#0A0908", // letterbox bars, video wells
          riser: "#1A1613", // raised surfaces
          edge: "#2A241F", // hairlines
        },
        bone: {
          DEFAULT: "#EDE6DA", // primary text — warm print white
          dim: "#A79E92", // secondary text
          faint: "#6B6459", // tertiary / disabled
        },
        tungsten: {
          DEFAULT: "#D9A05B", // the single accent
          soft: "#E8C08A", // hover / lighter accent
        },
        steel: "#6F8794", // cool grade, technical metadata
      },
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
        mono: ["DM Mono", "ui-monospace", "monospace"],
      },
      maxWidth: {
        shell: "84rem",
        prose: "38ch",
        copy: "62ch",
      },
      transitionTimingFunction: {
        // Editorial easing: fast out of the gate, long settle.
        cut: "cubic-bezier(0.22, 1, 0.36, 1)",
        wipe: "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
        600: "600ms",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(0,-3%,0) scale(1.06)" },
        },
        marquee: {
          from: { transform: "translate3d(0,0,0)" },
          to: { transform: "translate3d(-50%,0,0)" },
        },
      },
      animation: {
        drift: "drift 18s ease-in-out infinite",
        marquee: "marquee 42s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
