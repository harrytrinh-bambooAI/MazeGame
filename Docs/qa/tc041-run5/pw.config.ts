// Helen (QT-1) · TC-041 đợt 2 · cấu hình riêng: PW_PORT=5291 VITE_RELAY_URL=ws://localhost:5280/lan (vite chạy ngoài, reuse)
import { defineConfig, devices } from '@playwright/test';
const PORT = Number(process.env['PW_PORT'] ?? 5291);
export default defineConfig({
  testDir: './specs',
  timeout: 600_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { actionTimeout: 20_000, navigationTimeout: 45_000, baseURL: `http://localhost:${PORT}`, viewport: { width: 1280, height: 720 }, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } }],
});
