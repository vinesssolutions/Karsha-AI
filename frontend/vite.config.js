import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
<<<<<<< HEAD
})
=======
});
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
