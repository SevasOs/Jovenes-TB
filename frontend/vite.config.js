import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo, todo lo que empiece por /api se reenvía a FastAPI.
// Así no hay problemas de CORS y funciona igual desde el celular.
const proxy = { '/api': 'http://127.0.0.1:8000' }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
