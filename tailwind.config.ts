import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: "#F6EFE3",
        sand: "#E8DCC8",
        espresso: "#211914",
        rust: "#B85F42",
        amber: "#B9893F",
        sage: "#70846D",
        ink: "#253447",
      },
      boxShadow: {
        briefing: "0 24px 80px rgba(33,25,20,0.12)",
        insetHighlight: "inset 0 1px 1px rgba(255,255,255,0.42)",
      },
      transitionTimingFunction: { mass: "cubic-bezier(0.32,0.72,0,1)" },
    },
  },
  plugins: [],
};

export default config;
