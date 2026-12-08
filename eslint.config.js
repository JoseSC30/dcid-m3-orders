import security from "eslint-plugin-security";

export default [
  {
    ...security.configs.recommended,
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
];
