import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Private nested Node package — checked by its own TypeScript and Vitest config.
    "tutorial/**",
    // Prisma-generated client — never our code to lint.
    "app/generated/**",
    // Exact copies of the music concept tool, which runs without a bundler.
    "lib/agency/concept/**/*.js",
  ]),
  {
    rules: {
      // Allow intentionally-unused bindings when prefixed with "_" (the common
      // convention for placeholder args in test mocks and signature stubs).
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
    },
  },
]);

export default eslintConfig;
