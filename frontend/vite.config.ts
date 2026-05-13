import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/api": {
        //  target: "http://172.20.10.2:3000", target: "http://10.210.79.237:3000",
      //  target: "http://10.210.79.237:3000",
      target: "http://localhost:3000",
        changeOrigin: true,
      },
      base: "/",
    },
  },
});
