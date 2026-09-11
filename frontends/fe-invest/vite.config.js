import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    minify: 'esbuild',
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react/')) return 'react'
            if (id.includes('framer-motion')) return 'framer'
            if (id.includes('react-router')) return 'router'
            if (id.includes('lucide-react')) return 'lucide'
            if (id.includes('d3-geo') || id.includes('topojson')) return 'geo'
            return 'vendor'
          }
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
    chunkSizeWarningLimit: 600,
  },
  server: {
    port: 5174,
    proxy: {
      '/invest': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
      '/rag': {
        target: 'http://127.0.0.1:8100',
        changeOrigin: true,
        ws: true,
        rewrite: (path) => path.replace(/^\/rag/, ''),
      },
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        rewrite: (path) => `/invest${path}`,
      },
      '/uploads': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        rewrite: (path) => `/invest/api/portail/file${path.replace(/^\/uploads/, '')}`,
      },
    },
  },
})
