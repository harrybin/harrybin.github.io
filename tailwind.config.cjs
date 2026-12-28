function withOpacity(variableName) {
  return ({ opacityValue }) =>
    opacityValue === undefined
      ? `rgb(var(${variableName}))`
      : `rgba(var(${variableName}), ${opacityValue})`;
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      screens: { md: "768px", lg: "1024px", xl: "1280px" },
      colors: {
        bg: "rgb(var(--color-fill))",
        surface: "rgb(var(--color-card))",
        ink: "rgb(var(--color-text-base))",
        body: "rgb(var(--color-body))",
        muted: "rgb(var(--color-muted))",
        faint: "rgb(var(--color-faint))",
        accent: {
          DEFAULT: "rgb(var(--color-accent))",
          deep: "rgb(var(--color-accent-deep))",
          soft: "rgb(var(--color-accent-soft))",
        },
      },
      textColor: {
        skin: {
          base: withOpacity("--color-text-base"),
          accent: withOpacity("--color-accent"),
          inverted: withOpacity("--color-fill"),
        },
      },
      backgroundColor: {
        skin: {
          fill: withOpacity("--color-fill"),
          accent: withOpacity("--color-accent"),
          inverted: withOpacity("--color-text-base"),
          card: withOpacity("--color-card"),
          "card-muted": withOpacity("--color-card-muted"),
        },
      },
      borderColor: {
        skin: {
          line: withOpacity("--color-border"),
          fill: withOpacity("--color-text-base"),
          accent: withOpacity("--color-accent"),
        },
      },
      fill: {
        skin: {
          base: withOpacity("--color-text-base"),
          accent: withOpacity("--color-accent"),
        },
        transparent: "transparent",
      },
      outlineColor: { skin: { fill: withOpacity("--color-accent") } },
      fontFamily: {
        sans: ["Inter", "-apple-system", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
