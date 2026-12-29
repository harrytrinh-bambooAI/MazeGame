import { defineConfig } from 'vitest/config';
const root = process.env['ROOT'] ?? process.cwd();
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify('probe') },
  resolve: { alias: { '@': `${root}/src` } },
  test: { globals: true, include: ['probe399/**/*.probe.test.ts'], environment: 'node', testTimeout: 900_000, root },
});
