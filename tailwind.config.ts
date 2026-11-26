import type { Config } from "tailwindcss";
import { cores } from "./data/cores";

// Cores da marca: data/cores.ts.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: cores,
      fontFamily: {
        // Lamoric Rowen só tem maiúsculas: usar apenas em títulos e no logótipo.
        lamoric: ["var(--font-lamoric)", "Georgia", "serif"],
        cormorant: ["var(--font-cormorant)", "Georgia", "serif"],
        inter: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradiente-bordo":
          "radial-gradient(ellipse at 50% 20%, #6E1A2C 0%, #4A0E1A 55%, #340913 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
