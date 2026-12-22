import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#181C26",
        panel: "#202533",
        raised: "#283043",
        line: "#2E3546",
        fg: "#E6E8EE",
        muted: "#8E97AB",
        // A cor diz o tipo da conversa: âmbar = sala pública, verde-azulado = privado / você.
        public: { DEFAULT: "#F0B44C", soft: "#3A3122" },
        private: { DEFAULT: "#4FB3A0", deep: "#24564E", soft: "#1F3B39" },
        danger: "#E5736B",
      },
      fontFamily: {
        sans: ["var(--font-onest)", "system-ui", "sans-serif"],
      },
      keyframes: {
        blink: {
          "0%, 80%, 100%": { opacity: "0.25" },
          "40%": { opacity: "1" },
        },
      },
      animation: {
        blink: "blink 1.2s infinite ease-in-out",
      },
    },
  },
  plugins: [],
};
export default config;
