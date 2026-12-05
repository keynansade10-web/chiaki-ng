import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// בניית גרסת הדגמה סטטית בקובץ HTML יחיד: VITE_DEMO=1 vite build -c vite.demo.config.js
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { outDir: "dist-demo", assetsInlineLimit: 100000000 },
});
