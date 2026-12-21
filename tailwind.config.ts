import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic Light-first + Dark-roast tokens driven by CSS RGB variables
        canvas: {
          DEFAULT: "rgb(var(--c-canvas) / <alpha-value>)",
          elevated: "rgb(var(--c-elevated) / <alpha-value>)",
          subtle: "rgb(var(--c-subtle) / <alpha-value>)",
          hover: "rgb(var(--c-hover) / <alpha-value>)",
        },
        sage: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          hover: "rgb(var(--c-accent-hover) / <alpha-value>)",
          muted: "rgb(var(--c-accent-muted) / <alpha-value>)",
          soft: "rgb(var(--c-accent) / 0.12)",
          border: "rgb(var(--c-accent) / 0.28)",
        },
        stage: {
          DEFAULT: "rgb(var(--c-stage) / <alpha-value>)",
          warm: "rgb(var(--c-stage-warm) / <alpha-value>)",
        },
        line: {
          DEFAULT: "var(--c-line)",
          strong: "var(--c-line-strong)",
        },
        // Adaptive legacy-safe tokens so all routes stay harmonious in light & dark
        cream: {
          DEFAULT: "rgb(var(--c-canvas) / <alpha-value>)",
          50: "rgb(var(--c-on-accent) / <alpha-value>)",
          100: "rgb(var(--c-elevated) / <alpha-value>)",
          200: "rgb(var(--c-subtle) / <alpha-value>)",
          300: "rgb(var(--c-hover) / <alpha-value>)",
          400: "rgb(var(--c-ink-tertiary) / <alpha-value>)",
        },
        espresso: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          light: "rgb(var(--c-accent-hover) / <alpha-value>)",
          dark: "rgb(var(--c-accent-muted) / <alpha-value>)",
          soft: "rgb(var(--c-accent) / 0.12)",
        },
        roast: {
          DEFAULT: "rgb(var(--c-warm) / <alpha-value>)",
          light: "rgb(var(--c-warm-light) / <alpha-value>)",
          soft: "rgb(var(--c-warm) / 0.14)",
        },
        gold: {
          DEFAULT: "rgb(var(--c-warm) / <alpha-value>)",
          light: "rgb(var(--c-warm-light) / <alpha-value>)",
          muted: "rgb(var(--c-warm) / <alpha-value>)",
          soft: "rgb(var(--c-warm) / 0.14)",
        },
        obsidian: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          950: "#080908",
          900: "#0D0F0D",
          850: "#151815",
          800: "#1D211D",
          700: "#2A302A",
        },
        ink: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          secondary: "rgb(var(--c-ink-secondary) / <alpha-value>)",
          tertiary: "rgb(var(--c-ink-tertiary) / <alpha-value>)",
          inverse: "rgb(var(--c-on-accent) / <alpha-value>)",
        },
        success: {
          DEFAULT: "rgb(var(--c-success) / <alpha-value>)",
          soft: "rgb(var(--c-success) / 0.14)",
        },
        danger: {
          DEFAULT: "rgb(var(--c-danger) / <alpha-value>)",
          soft: "rgb(var(--c-danger) / 0.14)",
        },
      },
      fontFamily: {
        display: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
        editorial: [
          "var(--font-editorial)",
          "Georgia",
          "serif",
        ],
        serif: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
        sans: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      spacing: {
        "phi-1": "8px",
        "phi-2": "13px",
        "phi-3": "21px",
        "phi-4": "34px",
        "phi-5": "55px",
      },
      borderRadius: {
        ios: "13px",
        card: "21px",
        sheet: "34px",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        float: "var(--shadow-float)",
        dock: "var(--shadow-dock)",
        pill: "var(--shadow-pill)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s linear infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
