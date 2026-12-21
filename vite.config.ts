import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// BASE_PATH lets the site live in a subfolder, e.g. GitHub Pages: BASE_PATH=/gagnexx-site/
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react()],
  build: { chunkSizeWarningLimit: 600 },
});
