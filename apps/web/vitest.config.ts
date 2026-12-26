import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    exclude: ["node_modules/**", "e2e/**", ".next/**"]
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@sentinel/shared": path.resolve(__dirname, "../../packages/shared/src/index.ts")
    }
  }
});