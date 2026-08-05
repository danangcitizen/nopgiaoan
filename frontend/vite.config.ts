import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // Định nghĩa @ là thư mục src
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/api": {
        //  target: "http://172.20.10.2:3000", target: "http://10.210.79.237:3000",
      //  target: "http://10.210.79.237:3000",
      target: "http://localhost:3000",
              // target: "http://172.20.10.4:3000", 
      //  target: "http://172.20.10.2:3000",  
      //  target: "http://192.168.242.237:3000",
      // target: "http://172.20.10.9:3000",
        changeOrigin: true,
      },
      base: "/",
    },
  },
  // resolve: {
  //   alias: {
  //     "@": path.resolve(__dirname, "./src"),
  //   },
  // },
});
