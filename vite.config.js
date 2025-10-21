import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vitejs.dev/config/
export default defineConfig(({ command, ssrBuild }) => {
  return {
    plugins: [react()],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },

    build: {
      // Different output for client and server
      outDir: ssrBuild ? 'dist/server' : 'dist/client',
      ssr: ssrBuild ? 'src/entry-server.jsx' : undefined,
      rollupOptions: {
        input: ssrBuild ? undefined : 'index.html',
        output: {
          manualChunks: undefined
        }
      }
    },

    ssr: {
      // Externalize dependencies for SSR to reduce bundle size
      external: ['react', 'react-dom'],
      noExternal: ['@vitejs/plugin-react']
    },

    server: {
      // Useful if you need HMR on custom server
      middlewareMode: true,
      watch: {
        usePolling: true
      }
    }
  }
})
