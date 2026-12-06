import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: "var(--brand)",
        surface: "var(--surface)",
        ink: "var(--text-primary)",
        muted: "var(--text-muted)",
      },
      borderRadius: { card: "20px", input: "14px" },
    },
  },
  plugins: [],
};

export default config;
