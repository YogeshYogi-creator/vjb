import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
// Force restart to pick up react-is
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {},
  },
})
