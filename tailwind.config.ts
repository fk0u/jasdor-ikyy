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
        obsidian: {
          DEFAULT: "#0A0A0A",
          950: "#050505",
          900: "#0A0A0A",
          850: "#111111",
          800: "#1C1C1E",
          700: "#2C2C2E",
          600: "#3A3A3C",
          500: "#48484A",
        },
        gold: {
          DEFAULT: "#D4AF37",
          light: "#E6C968",
          muted: "#C9A227",
          dark: "#9F7E19",
          subtle: "rgba(212, 175, 55, 0.14)",
        },
        ink: {
          DEFAULT: "#F5F5F7",
          secondary: "#A1A1A6",
          tertiary: "#6E6E73",
        },
        success: {
          DEFAULT: "#4ADE80",
          soft: "#6EE7B7",
          bg: "rgba(74, 222, 128, 0.12)",
        },
        danger: {
          DEFAULT: "#F87171",
          soft: "#FCA5A5",
          bg: "rgba(248, 113, 113, 0.12)",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        ios: "14px",
        card: "18px",
        sheet: "24px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.45)",
        gold: "0 8px 24px rgba(212, 175, 55, 0.22)",
        "gold-sm": "0 4px 12px rgba(212, 175, 55, 0.18)",
        card: "0 4px 20px rgba(0, 0, 0, 0.35)",
        elevated: "0 20px 60px rgba(0, 0, 0, 0.65)",
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #E8CE72 0%, #D4AF37 50%, #B8911E 100%)",
        "surface-gradient":
          "linear-gradient(180deg, rgba(44, 44, 46, 0.4) 0%, rgba(28, 28, 30, 0.9) 100%)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s linear infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
