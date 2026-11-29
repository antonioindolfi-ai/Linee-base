/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

// Strict Content Security Policy, added to the production build only (the dev server needs
// inline scripts and a websocket for hot reload). connect-src 'none' forbids any network call.
const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'none'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const cspPlugin = (): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head',
    },
  ],
});

// Base path for GitHub Pages: set BASE_PATH (e.g. "/Linee-base/") at build time.
// Defaults to a relative base so the build also works from any sub-folder.
const base = process.env.BASE_PATH ?? './';

export default defineConfig({
  base,
  plugins: [react(), cspPlugin()],
  build: { outDir: 'dist', assetsInlineLimit: 0, sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
});
