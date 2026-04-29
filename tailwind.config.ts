import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080806",
        charcoal: "#12110e",
        ember: "#221a11",
        bone: "#f5efe4",
        muted: "#b6aa97",
        dim: "#7e7568",
        gold: "#d8b45d",
        brass: "#8d6b2f",
        moss: "#91b787",
        slateblue: "#8bb8ff",
        clay: "#d98b7d"
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Avenir Next", "Trebuchet MS", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 90px rgba(0, 0, 0, 0.42)",
        gold: "0 18px 55px rgba(216, 180, 93, 0.18)"
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem"
      }
    }
  },
  plugins: []
};

export default config;
