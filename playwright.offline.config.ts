import { defineConfig, devices } from '@playwright/test';

// Kiểm tra chơi offline trên BẢN BUILD (service worker chỉ bật ở bản build): npm run e2e:offline
export default defineConfig({
  testDir: 'tests/offline',
  timeout: 180_000,
  reporter: [['list']],
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5198', viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  webServer: { command: 'npx vite build && npx vite preview --port 5198 --strictPort', url: 'http://localhost:5198', reuseExistingServer: false, timeout: 180_000 },
});
