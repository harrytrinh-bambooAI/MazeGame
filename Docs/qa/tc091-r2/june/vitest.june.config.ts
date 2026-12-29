// Cấu hình vitest riêng cho probe của June (TC-091 R1): chỉ chạy tệp trong Docs/qa/tc091-r2/june.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('../../../../src', import.meta.url)) } },
  test: { globals: true, include: ['Docs/qa/tc091-r2/june/**/*.test.ts'], environment: 'node', testTimeout: 120_000, root: fileURLToPath(new URL('../../../../', import.meta.url)) },
});
