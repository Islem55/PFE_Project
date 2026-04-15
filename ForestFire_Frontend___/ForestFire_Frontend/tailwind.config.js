/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  prefix: "tw-", // Ajoute ce préfixe !
  corePlugins: {
    preflight: false, // Garde-le à false pour laisser Bootstrap gérer les bases
  },
  theme: {
    extend: {},
  },
  plugins: [],
};
