import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rollupOptions: { input: { landing: resolve(__dirname, 'index.html'), page3: resolve(__dirname, 'page-3.html'), contact: resolve(__dirname, 'contact.html'), notfound: resolve(__dirname, '404.html'), app: resolve(__dirname, 'app.html') } } },
  server: { port: 3030, watch: { ignored: ['**/release/**', '**/build/**', '**/screenshots/**'] } },
})
