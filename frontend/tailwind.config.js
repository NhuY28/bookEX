/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#3ecf8e",
          deep: "#24b47e",
          soft: "#4ade80",
        },
        ink: {
          DEFAULT: "#171717",
          secondary: "#212121",
          mute: "#707070",
          "mute-2": "#9a9a9a",
          faint: "#b2b2b2",
        },
        canvas: {
          DEFAULT: "#ffffff",
          soft: "#fafafa",
          night: "#1c1c1c",
          "night-soft": "#202020",
        },
        hairline: {
          DEFAULT: "#dfdfdf",
          strong: "#c7c7c7",
          cool: "#ededed",
          "cool-2": "#efefef",
          "cool-3": "#d4d4d4",
          dark: "#2e2e2e",
        },
        accent: {
          purple: "#6b01c2",
          violet: "#644fc1",
          yellow: "#ffdb13",
          tomato: "#ff2201",
          pink: "#c7007e",
          indigo: "#054cff",
          crimson: "#e2005a",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      letterSpacing: {
        tighter: "-1.92px",
        tight: "-0.72px",
        normal: "0",
      },
    },
  },
  plugins: [],
};
