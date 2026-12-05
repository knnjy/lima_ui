import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const absoluteApiUrl = env.VITE_API_URL?.match(/^(https?:\/\/[^/]+)(\/.*)?$/i)
  const apiTarget = absoluteApiUrl?.[1] ?? 'http://localhost:8080'
  const apiPath = absoluteApiUrl?.[2]?.replace(/\/$/, '') ?? ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (path) => `${apiPath}${path.replace(/^\/api/, '')}`,
        },
      },
    },
  }
})
