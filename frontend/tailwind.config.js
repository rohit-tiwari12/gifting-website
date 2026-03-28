/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        rose: {
          50: "#fff1f5",
          100: "#ffe4ec",
          200: "#fecdd8",
          400: "#fb7185",
          500: "#f43f5e",
          600: "#e11d48",
        },
        mint: {
          50: "#f0fdf6",
          100: "#dcfce8",
          200: "#bbf7d2",
          500: "#22c55e",
        },
      },
      fontFamily: {
        display: ["DM Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 18px 50px -12px rgba(244, 114, 182, 0.25)",
      },
    },
  },
  plugins: [],
};
