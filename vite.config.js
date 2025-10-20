import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'src/entry-server.jsx', // Server entry for SSR
    outDir: 'dist-ssr',          // Output for server build
  },
});
