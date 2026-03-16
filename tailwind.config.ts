import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        fg: "var(--fg)",
        card: "var(--card)",
        border: "var(--border)",
        muted: "var(--muted)",
        mutedFg: "var(--muted-fg)",
        primary: "var(--primary)",
        primaryFg: "var(--primary-fg)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      boxShadow: {
        "soft-xl": "0 20px 60px rgba(0,0,0,0.10)",
      },
    },
  },
  plugins: [],
} satisfies Config;

