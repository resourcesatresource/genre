import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://137.23.58.36",
        changeOrigin: true,
        secure: false,
      },
      "/health-check": {
        target: "https://137.23.58.36",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
