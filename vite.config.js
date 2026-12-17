import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site at /clue-grid/, so production builds use that
// base path. host: true lets phones on the same Wi-Fi open the dev server.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/clue-grid/' : '/',
  plugins: [react()],
  server: { host: true, port: 5173 },
}))
