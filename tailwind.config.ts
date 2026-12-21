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
        // Warm Editorial Coffee Palette
        cream: {
          DEFAULT: "#FAF6F0",
          50: "#FFFDF9",
          100: "#FAF6F0",
          200: "#F3ECE1",
          300: "#E8DDD0",
          400: "#D8C8B5",
        },
        espresso: {
          DEFAULT: "#1B3B2E",
          light: "#285543",
          dark: "#12281F",
          soft: "#E4EFE9",
        },
        roast: {
          DEFAULT: "#8B4B24",
          light: "#B06838",
          soft: "#F7E9DE",
        },
        gold: {
          DEFAULT: "#D4A642",
          light: "#EBC86E",
          muted: "#BA8E2C",
          soft: "#FBF1D7",
        },
        obsidian: {
          DEFAULT: "#111312",
          950: "#0A0B0A",
          900: "#111312",
          850: "#181B19",
          800: "#222624",
          700: "#2E3330",
        },
        ink: {
          DEFAULT: "#141615",
          secondary: "#5B5F5C",
          tertiary: "#8B8F8C",
          inverse: "#FAF6F0",
        },
        success: {
          DEFAULT: "#16A34A",
          soft: "#DCFCE7",
        },
        danger: {
          DEFAULT: "#DC2626",
          soft: "#FEE2E2",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        ios: "14px",
        card: "22px",
        sheet: "32px",
      },
      boxShadow: {
        soft: "0 6px 24px rgba(20, 22, 21, 0.06)",
        card: "0 10px 30px rgba(27, 36, 30, 0.07)",
        float: "0 18px 44px rgba(17, 19, 18, 0.22)",
        dock: "0 16px 48px rgba(10, 11, 10, 0.34)",
        pill: "0 8px 22px rgba(27, 59, 46, 0.25)",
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
