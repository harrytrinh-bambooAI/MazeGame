import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
const root = fileURLToPath(new URL('../../../', import.meta.url));
export default defineConfig({ root, define: { __APP_VERSION__: '"0.4.1-qa"' }, resolve: { alias: { '@': root + 'src' } }, test: { globals: true, include: ['Docs/qa/tc041-run2/money.test.ts'], environment: 'node', testTimeout: 180_000 } });
