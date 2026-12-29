// Cấu hình Playwright cho ca chơi chung của June: máy mới 0.9.1 ở cổng PW_PORT (5468), máy cũ v0.9.0 THẬT (worktree tag v0.9.0) ở cổng PW_OLD (5469).
import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env['PW_PORT'] ?? 5468);
const OLD = Number(process.env['PW_OLD'] ?? 5469);
const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const ROOT_OLD = process.env['OLD_ROOT'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/j326-090';
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '/Users/harry/.claude/jobs/51cfd598/tmp/j326-pwout-lan',
  timeout: 300_000,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } }],
  webServer: [
    { command: `VITE_LAN=1 npx vite --port ${PORT} --strictPort`, cwd: ROOT, url: `http://localhost:${PORT}`, reuseExistingServer: true, timeout: 60_000 },
    { command: `VITE_LAN=1 npx vite --port ${OLD} --strictPort`, cwd: ROOT_OLD, url: `http://localhost:${OLD}`, reuseExistingServer: true, timeout: 60_000 },
  ],
});
