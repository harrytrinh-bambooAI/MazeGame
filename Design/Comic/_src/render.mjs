// Render SVG → PNG bằng Playwright. Dùng: node Design/Comic/_src/render.mjs <in.svg> <out.png> <w> <h>
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const [, , i, o, w, h] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.setContent(`<body style="margin:0">${readFileSync(i, 'utf8')}</body>`); await p.screenshot({ path: o }); await b.close();
