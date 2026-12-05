import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = fs.realpathSync(fileURLToPath(new URL('.', import.meta.url)));

export default defineConfig({
  root: rootDir,
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
  },
});
