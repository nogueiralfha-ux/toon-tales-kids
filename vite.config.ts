import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ isSsrBuild }) => {
  return {
    root: configDir,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(configDir, '.'),
      },
    },
    build: {
      sourcemap: false,
      target: 'es2020',
      cssCodeSplit: true,
      ...(isSsrBuild
        ? {}
        : {
            rollupOptions: {
              output: {
                manualChunks(id) {
                  if (
                    id.includes('node_modules/react/') ||
                    id.includes('node_modules/react-dom/') ||
                    id.includes('node_modules/scheduler/')
                  ) {
                    return 'react';
                  }
                  if (id.includes('node_modules/@phosphor-icons/')) {
                    return 'phosphor-icons';
                  }
                },
              },
            },
          }),
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
