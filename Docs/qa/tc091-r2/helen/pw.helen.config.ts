// Playwright cho ca riêng của Tiara (TC-091 R1): PW_PORT=5465 npx playwright test -c Docs/qa/tc091-r2/tiara/playwright.tiara.config.ts --project=chromium --workers=1
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env['PW_PORT'] ?? 5465);
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 120_000,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: `VITE_LAN=1 npx vite --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 90_000, cwd: '../../../..' },
});
