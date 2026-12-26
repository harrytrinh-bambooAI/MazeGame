import { defineConfig, devices } from '@playwright/test';

// Bản thử renderer 3D (Docs/design-art/RENDER3D.md): cổng 5205, ảnh ở test-results-render3d/. Chạy: npx playwright test -c playwright.render3d.config.ts --workers=1
export default defineConfig({
  testDir: 'tests',
  testMatch: ['e2e/render3d.spec.ts'],
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  outputDir: 'test-results-render3d/pw',
  use: {
    baseURL: 'http://localhost:5205',
    viewport: { width: 932, height: 430 },
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', grepInvert: /PERF/, use: { ...devices['Desktop Chrome'], viewport: { width: 932, height: 430 } } },
    {
      // Đo hiệu năng cần GPU thật (headless mềm vẽ bằng SwiftShader → số khung hình không phản ánh máy thật).
      name: 'perf',
      grep: /PERF/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 932, height: 430 },
        channel: 'chromium',
        launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-swiftshader=false'] },
      },
    },
  ],
  webServer: {
    command: 'VITE_LAN=1 npx vite --port 5205 --strictPort',
    url: 'http://localhost:5205',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
