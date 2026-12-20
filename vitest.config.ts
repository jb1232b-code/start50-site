import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * Vitest config for Start50's pure-logic unit tests (the Design Director and the
 * registries). Node environment only — these tests import no React/Next code.
 * The "@/..." alias mirrors tsconfig so test imports match app imports.
 */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
