import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // /api/auth/masuk.php -> http://localhost:8080/auth/masuk.php (container PHP)
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (jalur) => jalur.replace(/^\/api/, ''),
      },
    },
  },
})
