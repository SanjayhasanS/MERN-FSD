import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND = 'https://mern-fsd-fc6k.onrender.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: BACKEND,
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
