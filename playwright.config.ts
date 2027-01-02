import { defineConfig, devices } from '@playwright/test';

// Cổng riêng cho từng agent: PW_PORT=5252 npx playwright test … (mặc định 5199). Xem Docs/qa/README.md.
const PORT = Number(process.env['PW_PORT'] ?? 5199);

// PW_GPU=1: bài e2e vẽ bằng GPU thật (mặc định TẮT). Chỉ đổi cách vẽ, không đổi khổ màn hay ngưỡng. Dùng cho bài chơi chung trên máy tải cao
// (vẽ phần mềm còn 1-3 khung/giây, giờ ván gần như đứng). KHÔNG dùng cho bài so ảnh chuẩn / đo màu trên ảnh chụp.
const GPU = process.env['PW_GPU'] === '1' ? { channel: 'chromium', launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] } } : {};

export default defineConfig({
  testDir: 'tests',
  testMatch: ['e2e/**/*.spec.ts', 'perf/**/*.spec.ts'],
  timeout: 90_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', testMatch: 'e2e/**/*.spec.ts', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 }, ...GPU } },
    {
      // Đo hiệu năng cần GPU thật (headless mặc định vẽ bằng phần mềm → số khung hình không phản ánh máy thật).
      name: 'perf',
      testMatch: 'perf/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        channel: 'chromium',
        launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-swiftshader=false'] },
      },
    },
  ],
  webServer: {
    command: `VITE_LAN=1 npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
