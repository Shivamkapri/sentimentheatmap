import { defineConfig } from 'vite'

// Vite dev server proxy configuration to avoid CORS during local development.
// All requests to /api/* will be proxied to http://13.204.162.142:8000
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://13.204.162.142:8000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
})
