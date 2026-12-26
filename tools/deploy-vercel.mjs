#!/usr/bin/env node
// Deploy lên Vercel từ GỐC repo (web tĩnh dist/ + Vercel Functions api/**). ACC-06.
// Dùng: npm run deploy:vercel [-- --dry-run | --help]. Cần đã `vercel login` + `vercel link` (không đọc/in token ở đây).
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RELAY = process.env.VITE_RELAY_URL || 'wss://mca-relay.fly.dev/lan';
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`deploy-vercel: chạy "npx vercel deploy --prod --yes" từ gốc repo.
  Build env truyền cho vite: VITE_RELAY_URL=${RELAY} (đổi bằng biến môi trường VITE_RELAY_URL khi chạy).
  API tài khoản chạy cùng domain (api/accounts/*), nên KHÔNG cần VITE_ACCOUNT_BASE.
  --dry-run  chỉ in lệnh, không chạy.`);
  process.exit(0);
}

const cmd = ['npx', 'vercel', 'deploy', '--prod', '--yes', '--build-env', `VITE_RELAY_URL=${RELAY}`];
if (args.includes('--dry-run')) {
  console.log(`[dry-run] cwd=${ROOT}\n[dry-run] ${cmd.join(' ')}`);
  process.exit(0);
}
const r = spawnSync(cmd[0], cmd.slice(1), { cwd: ROOT, stdio: 'inherit' });
process.exit(r.status ?? 1);
