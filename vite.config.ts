import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*.{js,ts,tsx}": "vp check --fix",
  },
  fmt: {
    semi: true,
    singleQuote: false,
    ignorePatterns: ["packages/website/src/bug-map/bugs.json"],
  },
  lint: {
    plugins: ["eslint", "typescript", "unicorn", "oxc", "import"],
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-var": "error",
      eqeqeq: "warn",
      "no-shadow": "warn",
      "object-shorthand": "error",
      "prefer-const": "warn",
      "prefer-template": "warn",
      "import/no-cycle": "warn",
      "import/no-namespace": "error",
      "typescript/consistent-type-assertions": ["warn", { assertionStyle: "never" }],
      "typescript/consistent-type-definitions": ["error", "interface"],
      "typescript/consistent-type-imports": "warn",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "warn",
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
    },
  },
});
