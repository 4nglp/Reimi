const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  // hover: styles only apply on devices that can actually hover
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Zen Kaku Gothic New"', '"Hiragino Sans"', '"Yu Gothic UI"', "sans-serif"],
        display: ['"Dela Gothic One"', '"Zen Kaku Gothic New"', "sans-serif"],
      },
      colors: {
        paper: token("paper"),
        surface: token("surface"),
        line: token("line"),
        control: token("control"),
        ink: token("ink"),
        muted: token("muted"),
        spot: token("spot"),
        "on-spot": token("on-spot"),
      },
      borderRadius: { cover: "4px", control: "8px" },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
    },
  },
  plugins: [],
};
