import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths work under any GitHub Pages address or a custom domain.
  base: './',
  plugins: [react(), tailwindcss()],
})
