import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { ViteImageOptimizer } from "vite-plugin-image-optimizer"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    ViteImageOptimizer({
      jpg: { quality: 58, mozjpeg: true },
      jpeg: { quality: 58, mozjpeg: true },
      png: { quality: 72 },
      webp: { quality: 72 },
      avif: { quality: 55 },
      svg: false,
    }),
  ],
  build: {
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return
          if (id.includes("@supabase")) return "supabase"
          if (id.includes("react-dom") || id.includes("react/")) return "react"
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
})