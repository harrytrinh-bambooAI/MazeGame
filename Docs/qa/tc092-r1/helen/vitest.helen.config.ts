// Cấu hình vitest cho probe của Tiara (TC-091 R1): chạy `ROOT=<worktree> npx vitest run --root <worktree> --config <tệp này> <probe>`.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = process.env['ROOT'] ?? process.cwd();
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify('probe') },
  resolve: { alias: { '@': `${root}/src` } },
  test: { globals: true, include: ['**/*.probe.test.ts'], environment: 'node', testTimeout: 120_000, root },
});
void fileURLToPath;
