import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      '/auth': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
      '/users': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
      '/roles': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
      '/permissions': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
      '/iot': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
      '/orion': {
        target: 'http://gateway:3000',
        changeOrigin: true,
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
