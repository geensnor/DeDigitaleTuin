import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import json from "@eslint/json";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import noUtm from "./eslint-plugin-no-utm.js";
import markdown from "@eslint/markdown";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.browser },
    rules: {
      "no-dupe-keys": "off",
    },
  },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,mts,cts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    files: ["**/*.json"],
    language: "json/json",
    extends: ["json/recommended"],
    plugins: { json, "no-utm": noUtm },
    rules: { "no-utm/no-utm": "error" },
  },
  {
    files: ["**/*.md"],
    extends: ["markdown/recommended"],
    plugins: { markdown, "no-utm": noUtm },
    rules: { "no-utm/no-utm": "error" },
  },
  {
    files: ["**/*.astro"],
    plugins: {
      astro,
    },
    extends: ["astro/all"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "astro/no-set-html-directive": "off",
    },
  },
]);
