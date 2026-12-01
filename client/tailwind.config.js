/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#202237",
        coral: "#f26e73",
        lilac: "#8d7cf6",
        paper: "#f6f7fb"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 70px rgba(31, 35, 67, 0.16)"
      }
    }
  },
  plugins: []
};
