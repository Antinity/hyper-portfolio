import { defineConfig } from "vite";

export default defineConfig({
  // main.js waits for the font with top-level await, which needs ES2022.
  build: { target: "es2022" },
});
