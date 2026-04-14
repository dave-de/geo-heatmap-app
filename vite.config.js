import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@mui/material') || id.includes('@mui/icons-material') || id.includes('@emotion/react') || id.includes('@emotion/styled')) {
            return 'vendor-mui';
          }
          if (id.includes('leaflet') || id.includes('react-leaflet')) {
            return 'vendor-map';
          }
          if (id.includes('react-router-dom') || id.includes('react-router')) {
            return 'vendor-router';
          }
        }
      }
    }
  }
})
