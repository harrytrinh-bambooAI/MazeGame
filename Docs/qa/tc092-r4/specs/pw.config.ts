import { defineConfig } from '@playwright/test';
const PORT = Number(process.env['PW_PORT'] ?? 5291);
export default defineConfig({
  testDir: '.', testMatch: '*.spec.ts', timeout: 420_000, workers: 1, fullyParallel: false, reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off' },
  projects: [{ name: 'webkit', use: { browserName: 'webkit' } }],
  webServer: { command: `VITE_LAN=1 npx vite --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 90_000, cwd: process.cwd() },
});
