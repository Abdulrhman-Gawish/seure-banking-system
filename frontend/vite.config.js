import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/users': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/accounts': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/transactions': {
        target: 'http://localhost:3003',
        changeOrigin: true,
      },
    },
  },
});
