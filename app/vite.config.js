import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/user": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/message": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/group": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
