import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const API_TARGET = process.env.VITE_API_TARGET ?? 'http://localhost:8100';

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],

  server: {
    port: 5173,
    proxy: {
      '/admin': { target: API_TARGET, changeOrigin: true, cookieDomainRewrite: 'localhost' },
      '/api':   { target: API_TARGET, changeOrigin: true, cookieDomainRewrite: 'localhost' },
      '/login': { target: API_TARGET, changeOrigin: true, cookieDomainRewrite: 'localhost' },
      '/logout':{ target: API_TARGET, changeOrigin: true, cookieDomainRewrite: 'localhost' },
      '/health':{ target: API_TARGET, changeOrigin: true, cookieDomainRewrite: 'localhost' },
      '/static':{ target: API_TARGET, changeOrigin: true },
    },
  },
})
