/*
  Branding configuration
  ----------------------
  This is the only file a school needs to edit for its identity.

  Text values may be a plain string, or an object with an English and a
  Chinese version: { en: "...", zh: "..." }.

  logo: optional path to a logo image, for example "assets/logo.png".
        Leave empty to use the built-in neutral mark.

  theme: any valid CSS color. js/main.js applies these as CSS variables and
         automatically picks a readable text color for the primary button.
*/

const SCHOOL_CONFIG = {
  name: { en: "Your School", zh: "你的学校" },
  shortName: { en: "Your School", zh: "你的学校" },
  tagline: {
    en: "Assemblies and events in one place.",
    zh: "集会与活动，一处查看。"
  },
  logo: "",
  theme: {
    primary: "#2563eb",
    accent: "#f59e0b",
    background: "#f8fafc",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#64748b",
    border: "#e2e8f0"
  },
  defaultLang: "en",
  sharedStore: {
    url: "https://api.restful-api.dev/objects/ff808181a2289a8e01a279d5e734166e"
  }
};
