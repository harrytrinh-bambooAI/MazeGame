// Cấu hình Playwright riêng của June (TC-091 R1). Chạy: PW_PORT=5467 npx playwright test -c Docs/qa/tc091-r1/june/pw.june.config.ts --workers=1 <tệp>
import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env['PW_PORT'] ?? 5467);
const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '/Users/harry/.claude/jobs/51cfd598/tmp/j326-pwout',
  timeout: 240_000,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } }],
  webServer: { command: `VITE_LAN=1 npx vite --port ${PORT} --strictPort`, cwd: ROOT, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 60_000 },
});
