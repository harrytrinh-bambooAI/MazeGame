import { defineConfig, devices } from '@playwright/test';

// Cổng: PW_PORT (mặc định 5198).
const PORT = Number(process.env['PW_PORT'] ?? 5198);

// Kiểm tra chơi offline trên BẢN BUILD (service worker chỉ bật ở bản build): npm run e2e:offline
export default defineConfig({
  testDir: 'tests/offline',
  timeout: 180_000,
  reporter: [['list']],
  use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORT}`, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  webServer: { command: `npx vite build && npx vite preview --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: false, timeout: 180_000 },
});
