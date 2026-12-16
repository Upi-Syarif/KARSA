import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // /api/auth/masuk.php -> http://127.0.0.1:8080/auth/masuk.php (container PHP).
      // 127.0.0.1, bukan localhost: port Docker hanya dibuka di IPv4 127.0.0.1, sedangkan
      // Node bisa me-resolve "localhost" ke IPv6 ::1.
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        rewrite: (jalur) => jalur.replace(/^\/api/, ''),
      },
    },
  },
})
