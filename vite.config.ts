import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths work at any address, including a subfolder.
  base: './',
  plugins: [react(), tailwindcss()],
})
