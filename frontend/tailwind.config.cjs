module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      colors: {
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        fog: "rgb(var(--color-fog) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        gold: "rgb(var(--color-gold) / <alpha-value>)"
      },
      boxShadow: {
        panel: "0 20px 40px -28px rgba(15, 23, 42, 0.4)"
      }
    }
  },
  plugins: []
};
