import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const { PORT = 3001 } = loadEnv(mode, import.meta.dirname, 'PORT')
  const backend = `http://127.0.0.1:${PORT}`

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': backend,
        '/info': backend,
      },
    },
  }
})
