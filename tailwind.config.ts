import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EDF1EE",
        ink: "#10302F",
        teal: { DEFAULT: "#1E6B66", soft: "#D6E6E2" },
        amber: { DEFAULT: "#E3A63A", deep: "#C98D22" },
      },
      fontFamily: { sans: ["var(--font-vazir)", "system-ui", "sans-serif"] },
      keyframes: {
        pop: {
          "0%": { opacity: "0", transform: "scale(.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: { pop: "pop .18s ease-out" },
    },
  },
  plugins: [],
};
export default config;
