import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "next/link": fileURLToPath(
        new URL("./node_modules/vinext/dist/shims/link.js", import.meta.url),
      ),
      "next/navigation": fileURLToPath(
        new URL("./node_modules/vinext/dist/shims/navigation.js", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    maxWorkers: 1,
  },
});
