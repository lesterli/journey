import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "journey",
    workersDev: true,
    compatibilityDate: "2026-12-07",
    // Astro builds the assets; scripts/deploy.mjs passes dist to cf directly.
    assets: {
      htmlHandling: "force-trailing-slash",
      notFoundHandling: "404-page",
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
});
