import { defineConfig } from "astro/config";

export default defineConfig({
  // Deployed URL (used for canonical / OG tags)
  site: "https://alexvillagomez.vercel.app",
  // The Content-Security-Policy in vercel.json blocks inline <style>, so always link stylesheets.
  build: { inlineStylesheets: "never" },
});
