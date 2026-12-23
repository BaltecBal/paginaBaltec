import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Removed the exclude option that was causing module loading issues
  build: {
    // three, for the sensor of /nuevo: a file apart, asked for when the visitor gets close.
    chunkSizeWarningLimit: 700,
    // Improve chunk loading strategy
    rollupOptions: {
      output: {
        manualChunks: {
          'lucide-react': ['lucide-react'],
          'react-vendor': ['react', 'react-dom']
        }
      }
    }
  }
});
