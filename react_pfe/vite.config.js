import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'unalleviating-tonisha-dryadic.ngrok-free.dev' // Ajoute ton URL ici
    ]
  }
})