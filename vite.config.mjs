import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './', // Important for Electron to resolve local files
  build: {
    rollupOptions: {
      input: {
        control: resolve(__dirname, 'src/control/index.html'),
        notch: resolve(__dirname, 'src/notch/index.html')
      }
    }
  }
});
