import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results-agentA',
  testMatch: ['e2e/**/*.spec.ts', 'perf/**/*.spec.ts'],
  timeout: 90_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5211',
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', testMatch: 'e2e/**/*.spec.ts', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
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
    command: 'VITE_LAN=1 npx vite --port 5211 --strictPort',
    url: 'http://localhost:5211',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
