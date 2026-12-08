import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aov: {
          bg: "#090d16",
          surface: "#111827",
          card: "#161f33",
          border: "#25314d",
          gold: "#e5b85c",
          cyan: "#38bdf8",
          crimson: "#ef4444",
          emerald: "#10b981",
        },
      },
    },
  },
  plugins: [],
};

export default config;
