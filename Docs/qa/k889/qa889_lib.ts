import { mkdirSync } from 'node:fs';
import { type Page } from '@playwright/test';

export const OUT = 'qa889-out';
mkdirSync(OUT, { recursive: true });
export const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
export const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
export const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png` });
export const log = (k: string, v: unknown) => console.log(`KQ ${k} ${JSON.stringify(v)}`);
