import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    // React Compiler memoizes components and hooks automatically,
    // so the code does not use useMemo / useCallback by hand.
    react({ babel: { plugins: ['babel-plugin-react-compiler'] } }),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    // Calls to /api/* go to the Express backend, so you don't need CORS in dev.
    proxy: { '/api': 'http://localhost:4000' },
  },
  // Vitest: components render in jsdom, with the same plugins (React Compiler
  // included) as the app. See src/test/ for the setup and helpers.
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
  },
});
