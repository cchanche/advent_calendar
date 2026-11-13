import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  // Relative asset URLs support static hosting under any directory.
  base: './',

  // Compile React components and Tailwind styles through Vite.
  plugins: [react(), tailwindcss()],

  // Share the @ source-import alias between the app and its tests.
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  // Integrate type-aware lint rules and TypeScript checking with Vite Plus.
  lint: {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },

  // Provide a browser-like DOM for React component tests.
  test: {
    environment: 'jsdom',
  },
});
