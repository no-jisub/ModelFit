import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { loadEnv } from "vite";

const productionEnv = loadEnv("production", process.cwd(), "");

export default defineConfig({
  output: "static",
  site:
    process.env.PUBLIC_SITE_URL || productionEnv.PUBLIC_SITE_URL || "https://modelfit-kr.web.app",
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, "") || "/";
        if (pathname.startsWith("/part/")) {
          // Sitemap runs after static rendering. Only include pages with our explicit index policy.
          const html = readFileSync(
            new URL(`./dist${pathname}/index.html`, import.meta.url),
            "utf8",
          );
          return html.includes('name="robots" content="index,follow"');
        }
        return (
          !["/find", "/report", "/admin", "/404", "/404.html", "/search-index.json"].includes(
            pathname,
          ) && !pathname.startsWith("/admin/")
        );
      },
    }),
  ],
  redirects: {
    "/part/skmagic-acl130z-filter": "/model/skmagic/acl130z0skpn#compatible-parts",
    "/part/wells-aq107-filter-set": "/model/wells/aq107#compatible-parts",
    "/part/wells-al106-filter-set": "/model/wells/al106#compatible-parts",
    "/part/winix-zero-s-replacement-filter": "/model/winix/azse430-jwk#compatible-parts",
  },
  trailingSlash: "never",
});
