import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        card: "var(--card)",
        fg: "var(--text)",
        muted: "var(--muted)",
        light: "var(--bg-light)",
        dark: "var(--text-dark)",
        "dark-muted": "var(--muted-dark)",
        ink: "var(--ink)",
        promo: "var(--promo)",
        accent: "var(--accent)",
        brand: "var(--brand)",
        "brand-hover": "var(--brand-hover)",
        "accent-deep": "var(--accent-deep)",
        line: "var(--line)",
        field: "var(--field)",
        "field-line": "var(--field-line)",
      },
      screens: { sm: "640px", md: "768px", lg: "980px", xl: "1280px" },
      fontFamily: { sans: ['"DM Sans"', "system-ui", "sans-serif"] },
    },
  },
};

export default config;
