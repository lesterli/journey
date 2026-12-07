import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  integrations: [
    sitemap({
      filter: (url) =>
        new URL(url).pathname.endsWith("/") &&
        new URL(url).pathname !== "/404/",
    }),
  ],
  output: "static",
  trailingSlash: "always",
});
