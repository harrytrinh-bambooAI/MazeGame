// Cấu hình vitest riêng cho probe của June (TC-092 R1): chỉ chạy tệp trong Docs/qa/tc092-r1/june.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('../../../../src', import.meta.url)) } },
  test: { globals: true, include: ['Docs/qa/tc092-r1/june/**/*.test.ts'], environment: 'node', testTimeout: 300_000, root: fileURLToPath(new URL('../../../../', import.meta.url)) },
});
