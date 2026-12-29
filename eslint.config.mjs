import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Imports go one way only: shared code -> features -> app.
const forbid = (files, group, message) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns: [{ group, message }] }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  forbid(
    ["src/components/**", "src/lib/**"],
    ["@/features/*", "@/features/**", "@/app/*", "@/app/**"],
    "Shared code must not know about features or pages.",
  ),
  forbid(["src/features/**"], ["@/app/*", "@/app/**"], "Features must not import from pages."),
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "backend/**", "shared/dist/**"]),
]);

export default eslintConfig;
