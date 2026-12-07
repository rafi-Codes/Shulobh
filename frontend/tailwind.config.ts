import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-border": "var(--color-surface-border)",
        divider: "var(--color-divider)",
        track: "var(--color-track)",
        brand: "var(--color-brand)",
        "brand-hover": "var(--color-brand-hover)",
        "brand-subtle": "var(--color-brand-subtle)",
        warm: "var(--color-warm)",
        "warm-subtle": "var(--color-warm-subtle)",
        ink: "var(--color-text-primary)",
        muted: "var(--color-text-muted)",
        success: "var(--color-success)",
        danger: "var(--color-danger)",
      },
      spacing: {
        1: "var(--space-1)",
        2: "var(--space-2)",
        3: "var(--space-3)",
        4: "var(--space-4)",
        5: "var(--space-5)",
        6: "var(--space-6)",
        8: "var(--space-8)",
        10: "var(--space-10)",
        12: "var(--space-12)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        input: "var(--radius-input)",
        lg: "var(--radius-lg)",
        card: "var(--radius-card)",
        xl: "var(--radius-xl)",
        pill: "var(--radius-pill)",
      },
      fontSize: {
        xs: "var(--text-xs)",
        sm: "var(--text-sm)",
        base: "var(--text-base)",
        lg: "var(--text-lg)",
        xl: "var(--text-xl)",
        "2xl": "var(--text-2xl)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        floating: "var(--shadow-floating)",
        raised: "var(--shadow-raised)",
      },
    },
  },
  plugins: [],
};

export default config;
