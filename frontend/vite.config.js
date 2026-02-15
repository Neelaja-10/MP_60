import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3001,
   // https: true,  // 👈 ENABLE HTTPS
    hmr: {
      protocol: 'wss',  // WebSocket Secure
      host: 'localhost'
    }
  }
})
