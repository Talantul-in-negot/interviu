/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/interviu/',
  plugins: [react()],
  json: { stringify: true }, // the question banks are read with JSON.parse, faster than as JavaScript
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
