/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["SCHABO", "Anton", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        cocoa: {
          950: "#140c0a",
          900: "#261e1b",
          800: "#55433e",
        },
        cream: {
          50: "#fff8f6",
          100: "#fff1ed",
          200: "#feede9",
          300: "#fbeae6",
          400: "#dbc1ba",
        },
        terracotta: {
          600: "#7e331d",
          700: "#682816",
          300: "#ffb5a0",
        },
        ink: {
          900: "#221a17",
          700: "#55433e",
        },
        sage: {
          100: "#c3e7db",
          700: "#48695f",
        },
      },
    },
  },
  plugins: [],
};
