import { defineConfig } from "vite";
import { resolve } from "node:path";

// Two pages: the home page and Insights. Article URLs (/insights/<slug>) are
// served by the Insights page, which reads the slug from the address: in dev
// by the rewrite below, on Vercel by vercel.json.
const insightsRewrite = {
  name: "insights-rewrite",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (/^\/insights\/[\w-]+\/?(\?.*)?$/.test(req.url)) req.url = "/insights/index.html";
      next();
    });
  },
};

export default defineConfig({
  plugins: [insightsRewrite],
  build: {
    // main.js waits for the font with top-level await, which needs ES2022.
    target: "es2022",
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        insights: resolve(import.meta.dirname, "insights/index.html"),
      },
    },
  },
});
