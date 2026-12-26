// Helen · K-53 · chạy tests/e2e/trade.spec.ts trên bản build đóng băng (cổng 5296, relay 5295), không webServer
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '../../../tests/e2e', testMatch: 'trade.spec.ts',
  timeout: 600_000, fullyParallel: false, workers: 1, reporter: [['list']],
  use: { actionTimeout: 20_000, navigationTimeout: 45_000, baseURL: 'http://localhost:5296', viewport: { width: 1280, height: 720 }, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } }],
});
