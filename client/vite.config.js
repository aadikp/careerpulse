import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Proxy API calls to Express during local development
      '/api': 'http://localhost:5000',
      // Proxy Socket.io connections to Express (WebSocket + polling)
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
      },
    },
  },
})
