import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-space-grotesk)", "monospace"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          midnight: "#000A45",
          navy: "#011C6B",
          cobalt: "#0039A2",
          royal: "#0058D4",
          cyan: "#3CD4FB",
          sky: "#0EA5E9",
          ice: "#EEF4FF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
